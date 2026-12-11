import type { Product } from "@bazta/types";
import { Controller, Get, Param, Query, Res } from "@nestjs/common";
import type { Response } from "express";
import { ProductQueryDto } from "./product-query.dto.js";
import { ProductsService } from "./products.service.js";

@Controller("products")
export class ProductsController {
  constructor(private readonly products: ProductsService) {}

  @Get()
  async findAll(
    @Query() query: ProductQueryDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<Product[]> {
    const { products, total } = await this.products.findAll(query);
    res.setHeader("X-Total-Count", String(total));
    return products;
  }

  @Get(":handle")
  findOne(@Param("handle") handle: string): Promise<Product> {
    return this.products.findByHandle(handle);
  }
}
