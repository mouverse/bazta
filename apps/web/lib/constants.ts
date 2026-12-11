import type { ProductSortKey } from "@bazta/types";

export const SITE_NAME = "Bazta";

export type SortFilterItem = {
  title: string;
  slug: string | null;
  sortKey: ProductSortKey;
  reverse: boolean;
};

export const defaultSort: SortFilterItem = {
  title: "Relevance",
  slug: null,
  sortKey: "RELEVANCE",
  reverse: false,
};

export const sorting: SortFilterItem[] = [
  defaultSort,
  {
    title: "Latest arrivals",
    slug: "latest-desc",
    sortKey: "CREATED_AT",
    reverse: true,
  },
  {
    title: "Price: Low to high",
    slug: "price-asc",
    sortKey: "PRICE",
    reverse: false,
  },
  {
    title: "Price: High to low",
    slug: "price-desc",
    sortKey: "PRICE",
    reverse: true,
  },
  {
    title: "Name: A to Z",
    slug: "name-asc",
    sortKey: "NAME",
    reverse: false,
  },
];

export const FEATURED_PRODUCT_TAG = "featured";

export const CART_COOKIE = "bazta_cart";
export const MEMBER_COOKIE = "bazta_member";
