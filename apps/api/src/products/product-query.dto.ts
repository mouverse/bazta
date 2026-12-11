import type { ProductSortKey } from "@bazta/types";
import { Transform, Type } from "class-transformer";
import {
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
} from "class-validator";

const sortKeys: ProductSortKey[] = ["RELEVANCE", "CREATED_AT", "PRICE", "NAME"];

/** Largest page a caller may ask for. */
export const MAX_PAGE_SIZE = 100;

/**
 * GET /products?q=&category=&sort=&reverse=&limit=&offset=
 * Without `limit` every match comes back; with it, one page of at most
 * MAX_PAGE_SIZE. The total number of matches is in the X-Total-Count header.
 */
export class ProductQueryDto {
  @IsOptional()
  @IsString()
  q?: string;

  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @Transform(({ value }) => String(value).toUpperCase())
  @IsIn(sortKeys)
  sort?: ProductSortKey;

  @IsOptional()
  @Transform(({ value }) => value === "true" || value === true)
  @IsBoolean()
  reverse?: boolean;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(MAX_PAGE_SIZE)
  limit?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  offset?: number;
}
