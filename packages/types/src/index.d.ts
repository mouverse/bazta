// Shared domain types for the Bazta storefront (apps/web) and the NestJS API
// (apps/api). Declarations only, so both apps can import them with `import type`
// without compiling this package.

export type CurrencyCode = string;

export type ProductImage = {
  url: string;
  altText: string;
  width: number;
  height: number;
};

export type ProductSpec = {
  name: string;
  value: string;
};

export type Category = {
  handle: string;
  title: string;
  description: string;
};

export type Product = {
  id: string;
  sku: string;
  gtin: string | null;
  handle: string;
  title: string;
  brand: string | null;
  description: string;
  specs: ProductSpec[];
  category: string;
  tags: string[];
  featuredImage: ProductImage;
  images: ProductImage[];
  currencyCode: CurrencyCode;
  /** Price for everyone. */
  regularPrice: number;
  /** Price for members. Always <= regularPrice. */
  memberPrice: number;
  /** Units available. 0 means the product cannot be added to the cart. */
  stock: number;
  createdAt: string;
  updatedAt: string;
};

/** A category with what the navigation and landing page show for it. */
export type CategorySummary = Category & {
  count: number;
  /** A few product photos to represent the category. */
  images: string[];
};

/** The slim product record the search dialog filters on the client. */
export type SearchItem = Pick<
  Product,
  | "sku"
  | "handle"
  | "title"
  | "brand"
  | "category"
  | "currencyCode"
  | "regularPrice"
  | "memberPrice"
  | "stock"
> & {
  image: string;
  categoryTitle: string;
};

/** What the cart stores per line: just a SKU and a quantity. */
export type CartEntry = {
  sku: string;
  quantity: number;
};

export type CartLine = {
  sku: string;
  quantity: number;
  product: Pick<
    Product,
    | "sku"
    | "handle"
    | "title"
    | "featuredImage"
    | "regularPrice"
    | "memberPrice"
    | "stock"
  >;
  unitPrice: number;
  lineTotal: number;
};

export type Cart = {
  lines: CartLine[];
  isMember: boolean;
  currencyCode: CurrencyCode;
  totalQuantity: number;
  /** Sum of lines at regular prices. */
  subtotal: number;
  /** How much a member saves (or is saving) on this cart. */
  memberSavings: number;
  /** What the customer pays. */
  total: number;
};

export type ProductSortKey = "RELEVANCE" | "CREATED_AT" | "PRICE" | "NAME";

export type ProductQuery = {
  query?: string;
  category?: string;
  sortKey?: ProductSortKey;
  reverse?: boolean;
};

/** What the customer types at checkout. No accounts, just delivery details. */
export type CustomerDetails = {
  name: string;
  phone: string;
  address: string;
  city: string;
  notes?: string;
};

export type OrderStatus = "PENDING_PAYMENT" | "PAID" | "CANCELLED";

/** POST /orders body. Prices are never sent: the API reprices from the database. */
export type CreateOrderInput = {
  customer: CustomerDetails;
  items: CartEntry[];
  isMember: boolean;
  /** Storefront origin, used for the Stripe success and cancel URLs. */
  returnUrl: string;
};

export type OrderItem = {
  sku: string;
  title: string;
  image: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
};

export type Order = {
  id: string;
  /** Human-friendly order number, e.g. 1042. */
  number: number;
  status: OrderStatus;
  customer: CustomerDetails;
  items: OrderItem[];
  isMember: boolean;
  currencyCode: CurrencyCode;
  subtotal: number;
  memberSavings: number;
  total: number;
  paidAt: string | null;
  createdAt: string;
};

export type CreateOrderResult = {
  order: Order;
  /** Stripe Checkout page to send the customer to. */
  checkoutUrl: string;
};
