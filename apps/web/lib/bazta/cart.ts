import "server-only";

import type { Cart, CartEntry } from "@bazta/types";
import { CART_COOKIE, MEMBER_COOKIE } from "lib/constants";
import { cookies } from "next/headers";
import { currencyCode, getProductsBySku } from ".";
import { buildCart } from "./pricing";

// Server-side cart. Until the NestJS backend has a cart service, the cart lives
// in an httpOnly cookie as [{ sku, quantity }] and is priced on every read, so
// prices and stock always come from the catalog, never from the browser.

export class CartError extends Error {}

const cookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  path: "/",
  maxAge: 60 * 60 * 24 * 30,
};

async function readEntries(): Promise<CartEntry[]> {
  const raw = (await cookies()).get(CART_COOKIE)?.value;
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter(
          (e): e is CartEntry =>
            typeof e?.sku === "string" && Number.isInteger(e?.quantity),
        )
      : [];
  } catch {
    return [];
  }
}

async function writeEntries(entries: CartEntry[]) {
  (await cookies()).set(
    CART_COOKIE,
    JSON.stringify(entries.filter((e) => e.quantity > 0)),
    cookieOptions,
  );
}

export async function getIsMember(): Promise<boolean> {
  return (await cookies()).get(MEMBER_COOKIE)?.value === "1";
}

export async function getCart(): Promise<Cart> {
  const [entries, isMember] = await Promise.all([readEntries(), getIsMember()]);
  const products = await getProductsBySku(entries.map((e) => e.sku));

  const lines = entries.flatMap((entry) => {
    const product = products.find((p) => p.sku === entry.sku);
    // Drop lines for products that no longer exist.
    if (!product) return [];
    return [{ sku: entry.sku, quantity: entry.quantity, product }];
  });

  return buildCart(lines, isMember, currencyCode);
}

export async function setLineQuantity(sku: string, quantity: number) {
  const [product] = await getProductsBySku([sku]);
  if (!product) throw new CartError("This product no longer exists.");

  if (quantity > 0 && product.stock === 0) {
    throw new CartError(`${product.title} is sold out.`);
  }
  if (quantity > product.stock) {
    throw new CartError(`Only ${product.stock} of ${product.title} in stock.`);
  }

  const entries = await readEntries();
  const existing = entries.find((e) => e.sku === sku);

  if (existing) {
    existing.quantity = quantity;
  } else if (quantity > 0) {
    entries.push({ sku, quantity });
  }

  await writeEntries(entries);
}

export async function addToCart(sku: string, quantity = 1) {
  const entries = await readEntries();
  const current = entries.find((e) => e.sku === sku)?.quantity ?? 0;
  await setLineQuantity(sku, current + quantity);
}

export async function removeFromCart(sku: string) {
  const entries = await readEntries();
  await writeEntries(entries.filter((e) => e.sku !== sku));
}

export async function setMembership(isMember: boolean) {
  const store = await cookies();
  if (isMember) {
    store.set(MEMBER_COOKIE, "1", {
      ...cookieOptions,
      maxAge: 60 * 60 * 24 * 365,
    });
  } else {
    store.delete(MEMBER_COOKIE);
  }
}

export async function clearCart() {
  (await cookies()).delete(CART_COOKIE);
}
