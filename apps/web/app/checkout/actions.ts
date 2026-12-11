"use server";

import type { CustomerDetails } from "@bazta/types";
import { getCart } from "lib/bazta/cart";
import { createOrder, OrderError } from "lib/bazta/orders";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export type CheckoutState = {
  error?: string;
  fieldErrors?: Partial<Record<keyof CustomerDetails, string>>;
  /** What the customer typed, so the form keeps it after an error. */
  values?: Partial<CustomerDetails>;
};

const field = (formData: FormData, name: string) =>
  String(formData.get(name) ?? "").trim();

// Same rule as the API's DTO; the API checks again.
const PHONE = /^\+?[\d\s\-()]{7,20}$/;

export async function placeOrder(
  _prev: CheckoutState,
  formData: FormData,
): Promise<CheckoutState> {
  const values: CustomerDetails = {
    name: field(formData, "name"),
    phone: field(formData, "phone"),
    address: field(formData, "address"),
    city: field(formData, "city"),
    notes: field(formData, "notes") || undefined,
  };

  const fieldErrors: CheckoutState["fieldErrors"] = {};
  if (!values.name) fieldErrors.name = "Enter your full name.";
  if (!PHONE.test(values.phone)) {
    fieldErrors.phone = "Enter a phone number, e.g. +971 50 123 4567.";
  }
  if (!values.address) fieldErrors.address = "Enter your delivery address.";
  if (!values.city) fieldErrors.city = "Choose your city.";
  if (Object.keys(fieldErrors).length) return { fieldErrors, values };

  const cart = await getCart();
  if (!cart.lines.length) redirect("/cart");

  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const protocol =
    h.get("x-forwarded-proto") ??
    (host?.startsWith("localhost") ? "http" : "https");

  let checkoutUrl: string;
  try {
    const result = await createOrder({
      customer: values,
      items: cart.lines.map((line) => ({
        sku: line.sku,
        quantity: line.quantity,
      })),
      isMember: cart.isMember,
      returnUrl: `${protocol}://${host}`,
    });
    checkoutUrl = result.checkoutUrl;
  } catch (e) {
    if (e instanceof OrderError) return { error: e.message, values };
    console.error("Placing the order failed:", e);
    return {
      error:
        process.env.NODE_ENV === "production"
          ? "We couldn't place your order. Please try again in a moment."
          : "Placing the order failed. Is the API running and BAZTA_API_URL set? See the server log.",
      values,
    };
  }

  redirect(checkoutUrl);
}
