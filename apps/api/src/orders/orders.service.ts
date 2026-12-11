import type { CreateOrderResult, Order, ProductImage } from "@bazta/types";
import {
  BadGatewayException,
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PrismaService } from "../prisma/prisma.service.js";
import { StripeService } from "../stripe/stripe.service.js";
import { CreateOrderDto } from "./dto/create-order.dto.js";
import { orderInclude, toOrder } from "./order.mapper.js";

const round = (amount: number) => Math.round(amount * 100) / 100;

@Injectable()
export class OrdersService {
  private readonly logger = new Logger(OrdersService.name);

  /** Public storefront origin for Stripe's return URLs. Never taken from a request. */
  private readonly siteUrl: string;

  constructor(
    private readonly prisma: PrismaService,
    private readonly stripe: StripeService,
    config: ConfigService,
  ) {
    const siteUrl =
      config.get<string>("SITE_URL") ??
      (process.env.NODE_ENV === "production"
        ? undefined
        : "http://localhost:3000");
    if (!siteUrl) throw new Error("SITE_URL is not set.");
    this.siteUrl = siteUrl.replace(/\/$/, "");
  }

  /**
   * Saves the order as PENDING_PAYMENT, then opens a Stripe Checkout session
   * for it. Prices and stock come from the database, never from the request.
   */
  async create(dto: CreateOrderDto): Promise<CreateOrderResult> {
    const quantities = new Map<string, number>();
    for (const item of dto.items) {
      quantities.set(item.sku, (quantities.get(item.sku) ?? 0) + item.quantity);
    }

    const products = await this.prisma.product.findMany({
      where: { sku: { in: [...quantities.keys()] } },
    });

    const lines = [...quantities].map(([sku, quantity]) => {
      const product = products.find((p) => p.sku === sku);
      if (!product) {
        throw new BadRequestException(`Product ${sku} no longer exists.`);
      }
      if (product.stock === 0) {
        throw new ConflictException(`${product.title} is sold out.`);
      }
      if (quantity > product.stock) {
        throw new ConflictException(
          `Only ${product.stock} of ${product.title} in stock.`,
        );
      }

      const regularPrice = product.regularPrice.toNumber();
      const memberPrice = product.memberPrice.toNumber();
      const unitPrice = dto.isMember ? memberPrice : regularPrice;
      const image =
        (product.images as unknown as ProductImage[])[0]?.url ?? "";

      return {
        product,
        quantity,
        image,
        regularPrice,
        memberPrice,
        unitPrice,
        lineTotal: round(unitPrice * quantity),
      };
    });

    const subtotal = round(
      lines.reduce((sum, l) => sum + l.regularPrice * l.quantity, 0),
    );
    const memberTotal = round(
      lines.reduce((sum, l) => sum + l.memberPrice * l.quantity, 0),
    );
    const currencyCode = lines[0]!.product.currencyCode;

    const order = await this.prisma.order.create({
      data: {
        customerName: dto.customer.name,
        customerPhone: dto.customer.phone,
        address: dto.customer.address,
        city: dto.customer.city,
        notes: dto.customer.notes || null,
        isMember: dto.isMember,
        currencyCode,
        subtotal,
        memberSavings: round(subtotal - memberTotal),
        total: dto.isMember ? memberTotal : subtotal,
        items: {
          create: lines.map((l) => ({
            productId: l.product.id,
            sku: l.product.sku,
            title: l.product.title,
            image: l.image,
            quantity: l.quantity,
            unitPrice: l.unitPrice,
            lineTotal: l.lineTotal,
          })),
        },
      },
    });

    let session;
    try {
      session = await this.stripe.stripe.checkout.sessions.create({
        mode: "payment",
        client_reference_id: order.id,
        line_items: lines.map((l) => ({
          quantity: l.quantity,
          price_data: {
            currency: currencyCode.toLowerCase(),
            unit_amount: Math.round(l.unitPrice * 100),
            product_data: {
              name: l.product.title,
              images: l.image ? [l.image] : [],
              metadata: { sku: l.product.sku },
            },
          },
        })),
        metadata: { orderId: order.id, orderNumber: String(order.number) },
        success_url: `${this.siteUrl}/checkout/complete?order=${order.id}`,
        cancel_url: `${this.siteUrl}/checkout?cancelled=1`,
      });
    } catch (e) {
      this.logger.error(`Stripe checkout failed for order ${order.id}`, e);
      await this.prisma.order.update({
        where: { id: order.id },
        data: { status: "CANCELLED" },
      });
      throw new BadGatewayException("Could not start the payment. Try again.");
    }

    const saved = await this.prisma.order.update({
      where: { id: order.id },
      data: { stripeSessionId: session.id },
      include: orderInclude,
    });

    return { order: toOrder(saved), checkoutUrl: session.url! };
  }

  async findOne(id: string): Promise<Order> {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: orderInclude,
    });
    if (!order) throw new NotFoundException(`No order with id "${id}"`);
    return toOrder(order);
  }

  /**
   * Called when Stripe sends the customer back. Asks Stripe whether the
   * session is paid; if so, marks the order PAID and takes the items out of
   * stock. Safe to call more than once.
   */
  async confirmPayment(id: string): Promise<Order> {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: orderInclude,
    });
    if (!order) throw new NotFoundException(`No order with id "${id}"`);
    if (order.status !== "PENDING_PAYMENT" || !order.stripeSessionId) {
      return toOrder(order);
    }

    const session = await this.stripe.stripe.checkout.sessions.retrieve(
      order.stripeSessionId,
    );
    if (session.payment_status !== "paid") return toOrder(order);

    await this.prisma.$transaction(async (tx) => {
      // Only the first confirmation flips the status and moves stock.
      const { count } = await tx.order.updateMany({
        where: { id, status: "PENDING_PAYMENT" },
        data: { status: "PAID", paidAt: new Date() },
      });
      if (count === 0) return;

      for (const item of order.items) {
        await tx.$executeRaw`
          UPDATE "Product"
          SET "stock" = GREATEST("stock" - ${item.quantity}, 0), "updatedAt" = NOW()
          WHERE "id" = ${item.productId}`;
      }
    });

    return this.findOne(id);
  }
}
