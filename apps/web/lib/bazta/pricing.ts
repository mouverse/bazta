import type { Cart, CartLine, Product } from "@bazta/types";

// Pure pricing rules, shared by the server cart and the optimistic client cart
// so both always agree on totals.

type PricedProduct = Pick<Product, "regularPrice" | "memberPrice">;

const round = (amount: number) => Math.round(amount * 100) / 100;

export function unitPrice(product: PricedProduct, isMember: boolean): number {
  return isMember ? product.memberPrice : product.regularPrice;
}

export function memberSaving(product: PricedProduct): number {
  return round(product.regularPrice - product.memberPrice);
}

/** Whole-number percentage a member saves, e.g. 27. */
export function memberSavingPercent(product: PricedProduct): number {
  if (product.regularPrice <= 0) return 0;
  return Math.round(
    ((product.regularPrice - product.memberPrice) / product.regularPrice) * 100,
  );
}

export function buildCart(
  lines: Pick<CartLine, "sku" | "quantity" | "product">[],
  isMember: boolean,
  currencyCode: string,
): Cart {
  const pricedLines: CartLine[] = lines.map((line) => {
    const price = unitPrice(line.product, isMember);
    return {
      ...line,
      unitPrice: price,
      lineTotal: round(price * line.quantity),
    };
  });

  const subtotal = round(
    pricedLines.reduce(
      (sum, line) => sum + line.product.regularPrice * line.quantity,
      0,
    ),
  );
  const memberTotal = round(
    pricedLines.reduce(
      (sum, line) => sum + line.product.memberPrice * line.quantity,
      0,
    ),
  );

  return {
    lines: pricedLines,
    isMember,
    currencyCode,
    totalQuantity: pricedLines.reduce((sum, line) => sum + line.quantity, 0),
    subtotal,
    memberSavings: round(subtotal - memberTotal),
    total: isMember ? memberTotal : subtotal,
  };
}
