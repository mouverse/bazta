"use client";

import type { Product } from "@bazta/types";
import { Button } from "@/components/ui/button";
import { Loader2, ShoppingBag } from "lucide-react";
import { useAddToCart } from "./use-add-to-cart";

export function AddToCart({ product }: { product: Product }) {
  const { add, pending, error, soldOut, maxedOut } = useAddToCart(product);

  return (
    <div className="flex flex-col gap-2">
      <Button
        size="lg"
        className="h-12 w-full rounded-full text-base"
        disabled={soldOut || maxedOut || pending}
        // The gallery's current photo is the one that flies.
        onClick={() => add(document.querySelector('[data-fly-source="main"]'))}
      >
        {pending ? <Loader2 className="animate-spin" /> : <ShoppingBag />}
        {soldOut
          ? "Out of stock"
          : maxedOut
            ? "All available stock is in your cart"
            : "Add to cart"}
      </Button>
      {error ? (
        <p role="alert" className="text-center text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function AddToCartFallback() {
  return (
    <Button size="lg" className="h-12 w-full rounded-full text-base" disabled>
      <ShoppingBag /> Add to cart
    </Button>
  );
}
