"use client";

import type { Product } from "@bazta/types";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useAddToCart } from "components/cart/use-add-to-cart";
import { Check, Loader2, Plus } from "lucide-react";
import { useState } from "react";

const className =
  "size-10 rounded-full shadow-md transition-transform hover:scale-105";

export function QuickAdd({ product }: { product: Product }) {
  const { add, pending, error, maxedOut } = useAddToCart(product);
  const [hovered, setHovered] = useState(false);
  const label = maxedOut ? "All stock is in your cart" : "Add to cart";

  // Own provider: cards also render outside the layout's providers (e.g.
  // during Next's instant-navigation validation), where Tooltip would throw.
  // A failed add keeps the tooltip open with the reason.
  return (
    <TooltipProvider delayDuration={300}>
      <Tooltip open={Boolean(error) || hovered} onOpenChange={setHovered}>
        <TooltipTrigger asChild>
          <Button
            size="icon-lg"
            className={className}
            aria-label={`${label}: ${product.title}`}
            disabled={pending || maxedOut}
            onClick={(event) =>
              add(event.currentTarget.closest("[data-fly-source]"))
            }
          >
            {pending ? (
              <Loader2 className="animate-spin" />
            ) : maxedOut ? (
              <Check />
            ) : (
              <Plus />
            )}
          </Button>
        </TooltipTrigger>
        <TooltipContent role={error ? "alert" : undefined}>
          {error ?? label}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

export function QuickAddFallback() {
  return (
    <Button size="icon-lg" className={className} disabled aria-hidden>
      <Plus />
    </Button>
  );
}
