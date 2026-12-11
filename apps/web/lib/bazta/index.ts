import type {
  Category,
  CategorySummary,
  Product,
  ProductQuery,
  SearchItem,
} from "@bazta/types";
import { FEATURED_PRODUCT_TAG } from "lib/constants";
import { cacheLife } from "next/cache";
import { queryProducts } from "./query";

// Product data comes from the NestJS API (BAZTA_API_URL), which reads Postgres.
//
// Caching: the catalogue is the same for every
// visitor, so it is loaded whole into one server cache entry ("use cache")
// and every listing, search and sort is worked out from it in memory. That is
// one API call per refresh instead of one per query and sort combination.
// It refreshes on the "catalog" profile in next.config.ts.

const API_URL = process.env.BAZTA_API_URL?.replace(/\/$/, "");

async function apiFetch<T>(path: string): Promise<T> {
  if (!API_URL) {
    throw new Error("BAZTA_API_URL is not set. Point it at the Bazta API.");
  }

  const res = await fetch(`${API_URL}${path}`);

  if (res.status === 404) return undefined as T;
  if (!res.ok) {
    throw new Error(`Bazta API ${path} failed with ${res.status}`);
  }

  return res.json() as Promise<T>;
}

export const currencyCode = "AED";

// The API serves at most 100 products per request; the catalogue is read in
// pages of that size until a short page says it is done.
const API_PAGE = 100;
const MAX_PRODUCTS = 5000;

/** Every product, in catalogue order (newest first). */
async function loadCatalog(): Promise<Product[]> {
  "use cache";
  cacheLife("catalog");

  const products: Product[] = [];
  for (let offset = 0; offset < MAX_PRODUCTS; offset += API_PAGE) {
    const page = await apiFetch<Product[]>(
      `/products?limit=${API_PAGE}&offset=${offset}`,
    );
    products.push(...page);
    if (page.length < API_PAGE) break;
  }
  return products;
}

export async function getProducts(
  query: ProductQuery = {},
): Promise<Product[]> {
  return queryProducts(await loadCatalog(), query);
}

export async function getProduct(handle: string): Promise<Product | undefined> {
  const products = await loadCatalog();
  return products.find((product) => product.handle === handle);
}

export async function getProductsBySku(skus: string[]): Promise<Product[]> {
  const products = await getProducts();
  return products.filter((product) => skus.includes(product.sku));
}

export async function getFeaturedProducts(): Promise<Product[]> {
  const products = await getProducts();
  return products.filter((product) =>
    product.tags.includes(FEATURED_PRODUCT_TAG),
  );
}

export async function getProductRecommendations(
  product: Product,
): Promise<Product[]> {
  const sameCategory = await getProducts({ category: product.category });
  return sameCategory.filter((p) => p.sku !== product.sku).slice(0, 8);
}

export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheLife("reference");

  return apiFetch<Category[]>("/categories");
}

export async function getCategorySummaries(): Promise<CategorySummary[]> {
  const [categories, products] = await Promise.all([
    getCategories(),
    getProducts(),
  ]);

  return categories.map((category) => {
    const inCategory = products.filter((p) => p.category === category.handle);
    return {
      ...category,
      count: inCategory.length,
      images: inCategory
        .filter((p) => p.stock > 0)
        .slice(0, 3)
        .map((p) => p.featuredImage.url),
    };
  });
}

// Everything the search dialog needs, and nothing more. With thousands of
// products this moves to a search endpoint on the NestJS API.
export async function getSearchIndex(): Promise<SearchItem[]> {
  const [categories, products] = await Promise.all([
    getCategories(),
    getProducts({ sortKey: "CREATED_AT", reverse: true }),
  ]);
  const titles = new Map(categories.map((c) => [c.handle, c.title]));

  return products.map((p) => ({
    sku: p.sku,
    handle: p.handle,
    title: p.title,
    brand: p.brand,
    category: p.category,
    categoryTitle: titles.get(p.category) ?? p.category,
    currencyCode: p.currencyCode,
    regularPrice: p.regularPrice,
    memberPrice: p.memberPrice,
    stock: p.stock,
    image: p.featuredImage.url,
  }));
}

export async function getCategory(
  handle: string,
): Promise<Category | undefined> {
  const categories = await getCategories();
  return categories.find((category) => category.handle === handle);
}
