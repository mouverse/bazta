import type { Category } from "@bazta/types";
import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service.js";

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(): Promise<Category[]> {
    return this.prisma.category.findMany({
      select: { handle: true, title: true, description: true },
      orderBy: { position: "asc" },
    });
  }
}
