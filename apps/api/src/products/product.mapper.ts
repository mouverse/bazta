import type { Product, ProductImage, ProductSpec } from "@bazta/types";
import type { Product as ProductRow } from "../generated/prisma/client.js";

const placeholderImage: ProductImage = {
  url: "",
  altText: "",
  width: 1000,
  height: 1000,
};

export function toProduct(row: ProductRow): Product {
  const images = row.images as unknown as ProductImage[];

  return {
    id: row.id,
    sku: row.sku,
    gtin: row.gtin,
    handle: row.handle,
    title: row.title,
    brand: row.brand,
    description: row.description,
    specs: row.specs as unknown as ProductSpec[],
    category: row.categoryHandle,
    tags: row.tags,
    featuredImage: images[0] ?? placeholderImage,
    images,
    currencyCode: row.currencyCode,
    regularPrice: row.regularPrice.toNumber(),
    memberPrice: row.memberPrice.toNumber(),
    stock: row.stock,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}
