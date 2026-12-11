import { getCategories, getProducts } from "lib/bazta";
import { baseUrl } from "lib/url";
import { MetadataRoute } from "next";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, products] = await Promise.all([
    getCategories(),
    getProducts(),
  ]);

  return [
    { url: baseUrl },
    { url: `${baseUrl}/search` },
    ...categories.map((category) => ({
      url: `${baseUrl}/search/${category.handle}`,
    })),
    ...products.map((product) => ({
      url: `${baseUrl}/product/${product.handle}`,
      lastModified: product.updatedAt,
    })),
  ];
}
