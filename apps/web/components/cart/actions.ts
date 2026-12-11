"use server";

import {
  addToCart,
  CartError,
  removeFromCart,
  setLineQuantity,
  setMembership,
} from "lib/bazta/cart";

const errorMessage = (e: unknown, fallback: string) =>
  e instanceof CartError ? e.message : fallback;

// Each action returns an error message for the UI to show, or nothing.

export async function addItem(sku: string): Promise<string | undefined> {
  try {
    await addToCart(sku, 1);
  } catch (e) {
    return errorMessage(e, "Error adding item to cart");
  }
}

export async function removeItem(sku: string): Promise<string | undefined> {
  try {
    await removeFromCart(sku);
  } catch (e) {
    return errorMessage(e, "Error removing item from cart");
  }
}

export async function updateItemQuantity(payload: {
  sku: string;
  quantity: number;
}): Promise<string | undefined> {
  try {
    await setLineQuantity(payload.sku, payload.quantity);
  } catch (e) {
    console.error(e);
    return errorMessage(e, "Error updating item quantity");
  }
}

export async function updateMembership(isMember: boolean) {
  await setMembership(isMember);
}
