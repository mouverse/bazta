import type { Product, ProductSortKey } from "@bazta/types";
import { Injectable, NotFoundException } from "@nestjs/common";
import type { Prisma } from "../generated/prisma/client.js";
import { PrismaService } from "../prisma/prisma.service.js";
import { toProduct } from "./product.mapper.js";
import { ProductQueryDto } from "./product-query.dto.js";

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  /** One page of matching products (all of them without `limit`), and how many match. */
  async findAll({
    q,
    category,
    sort = "RELEVANCE",
    reverse = false,
    limit,
    offset = 0,
  }: ProductQueryDto): Promise<{ products: Product[]; total: number }> {
    // Every word must match somewhere: title, brand, SKU, category or description.
    const words = (q ?? "").toLowerCase().split(/\s+/).filter(Boolean);
    const where: Prisma.ProductWhereInput = {
      categoryHandle: category || undefined,
      AND: words.map((word) => ({
        OR: [
          { title: { contains: word, mode: "insensitive" } },
          { brand: { contains: word, mode: "insensitive" } },
          { sku: { contains: word, mode: "insensitive" } },
          { categoryHandle: { contains: word, mode: "insensitive" } },
          { description: { contains: word, mode: "insensitive" } },
        ],
      })),
    };

    const dir: Prisma.SortOrder = reverse ? "desc" : "asc";
    const orderBy: Record<
      ProductSortKey,
      Prisma.ProductOrderByWithRelationInput
    > = {
      PRICE: { regularPrice: dir },
      CREATED_AT: { createdAt: dir },
      NAME: { title: dir },
      // Newest first.
      RELEVANCE: { createdAt: reverse ? "asc" : "desc" },
    };

    const [rows, total] = await this.prisma.$transaction([
      this.prisma.product.findMany({
        where,
        orderBy: [orderBy[sort], { id: "asc" }],
        skip: offset,
        take: limit,
      }),
      this.prisma.product.count({ where }),
    ]);
    return { products: rows.map(toProduct), total };
  }

  async findByHandle(handle: string): Promise<Product> {
    const row = await this.prisma.product.findUnique({ where: { handle } });
    if (!row) throw new NotFoundException(`No product with handle "${handle}"`);
    return toProduct(row);
  }
}
