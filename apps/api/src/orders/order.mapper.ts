import type { Order } from "@bazta/types";
import type { Prisma } from "../generated/prisma/client.js";

export const orderInclude = { items: true } satisfies Prisma.OrderInclude;

export type OrderRow = Prisma.OrderGetPayload<{ include: typeof orderInclude }>;

export function toOrder(row: OrderRow): Order {
  return {
    id: row.id,
    number: row.number,
    status: row.status,
    customer: {
      name: row.customerName,
      phone: row.customerPhone,
      address: row.address,
      city: row.city,
      notes: row.notes ?? undefined,
    },
    items: row.items.map((item) => ({
      sku: item.sku,
      title: item.title,
      image: item.image,
      quantity: item.quantity,
      unitPrice: item.unitPrice.toNumber(),
      lineTotal: item.lineTotal.toNumber(),
    })),
    isMember: row.isMember,
    currencyCode: row.currencyCode,
    subtotal: row.subtotal.toNumber(),
    memberSavings: row.memberSavings.toNumber(),
    total: row.total.toNumber(),
    paidAt: row.paidAt?.toISOString() ?? null,
    createdAt: row.createdAt.toISOString(),
  };
}
