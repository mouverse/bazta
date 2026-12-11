"use client";

import type { Product } from "@bazta/types";
import { flyToCart } from "@/lib/fly-to-cart";
import { useUi } from "@/lib/stores/ui";
import { useEffect, useState, useTransition } from "react";
import { addItem } from "./actions";
import { useCart } from "./cart-context";

/**
 * Optimistic add-to-cart, shared by every add button. On success the photo
 * flies to the cart button, the count bumps, then the cart opens. A failure
 * comes back as `error` for the button to show next to itself.
 */
export function useAddToCart(product: Product) {
  const { cart, addCartItem } = useCart();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  // The message is a nudge, not a state: it goes after a few seconds.
  useEffect(() => {
    if (!error) return;
    const timer = window.setTimeout(() => setError(null), 5000);
    return () => window.clearTimeout(timer);
  }, [error]);

  const inCart = cart.lines.find((l) => l.sku === product.sku)?.quantity ?? 0;
  const soldOut = product.stock === 0;
  const maxedOut = !soldOut && inCart >= product.stock;

  /** `source` holds the photo that flies to the cart. */
  const add = (source: Element | null) =>
    startTransition(async () => {
      setError(null);
      addCartItem(product);
      const message = await addItem(product.sku);

      if (message) {
        setError(message);
        return;
      }

      // Not awaited: the button is done once the server says yes.
      void flyToCart(source).then(() => {
        const ui = useUi.getState();
        ui.bumpCart();
        window.setTimeout(() => ui.setCartOpen(true), 160);
      });
    });

  return { add, pending, error, soldOut, maxedOut, inCart };
}
