import type { Product, ProductQuery } from "@bazta/types";

// Filtering and sorting of the product list, in memory.

const matches = (product: Product, query: string) => {
  const haystack = [
    product.title,
    product.brand,
    product.sku,
    product.category,
    product.description,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => haystack.includes(word));
};

export function queryProducts(
  products: Product[],
  { query, category, sortKey = "RELEVANCE", reverse = false }: ProductQuery,
): Product[] {
  let result = products;

  if (category) {
    result = result.filter((product) => product.category === category);
  }

  if (query) {
    result = result.filter((product) => matches(product, query));
  }

  const sorted = [...result];

  switch (sortKey) {
    case "PRICE":
      sorted.sort((a, b) => a.regularPrice - b.regularPrice);
      break;
    case "CREATED_AT":
      sorted.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
      break;
    case "NAME":
      sorted.sort((a, b) => a.title.localeCompare(b.title));
      break;
    case "RELEVANCE":
      break;
  }

  return reverse ? sorted.reverse() : sorted;
}
