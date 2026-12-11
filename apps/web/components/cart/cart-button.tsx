"use client";

import NumberFlow from "@number-flow/react";
import { Button } from "@/components/ui/button";
import { useUi } from "@/lib/stores/ui";
import { cn } from "@/lib/utils";
import { ShoppingBag } from "lucide-react";
import { useCart } from "./cart-context";

const className = "h-10 gap-2 rounded-full px-4";

export function CartButton() {
  const { cart } = useCart();
  const bump = useUi((s) => s.cartBump);
  const count = cart.totalQuantity;

  return (
    <Button
      data-cart-target=""
      className={className}
      aria-label={`Cart, ${count} ${count === 1 ? "item" : "items"}`}
      onClick={() => useUi.getState().setCartOpen(true)}
    >
      {/* Keyed so each landing product replays the bump. */}
      <span
        key={bump}
        className={cn("flex items-center gap-2", bump > 0 && "animate-bump")}
      >
        <ShoppingBag />
        <span className="hidden sm:inline">Cart</span>
        <NumberFlow value={count} className="tabular-nums" />
      </span>
    </Button>
  );
}

export function CartButtonFallback() {
  return (
    <Button className={className} aria-label="Cart" disabled>
      <ShoppingBag />
      <span className="hidden sm:inline">Cart</span>
    </Button>
  );
}
