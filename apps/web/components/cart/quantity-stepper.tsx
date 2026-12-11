"use client";

import type { CartLine } from "@bazta/types";
import { Button } from "@/components/ui/button";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useUi } from "@/lib/stores/ui";
import { useTransition } from "react";
import { removeItem, updateItemQuantity } from "./actions";

type UpdateCartItem = (sku: string, type: "plus" | "minus" | "delete") => void;

export function QuantityStepper({
  item,
  updateCartItem,
  onError,
}: {
  item: CartLine;
  updateCartItem: UpdateCartItem;
  onError: (message: string | null) => void;
}) {
  const [, start] = useTransition();
  const atStockLimit = item.quantity >= item.product.stock;

  const change = (type: "plus" | "minus") =>
    start(async () => {
      onError(null);
      updateCartItem(item.sku, type);
      const error = await updateItemQuantity({
        sku: item.sku,
        quantity: type === "plus" ? item.quantity + 1 : item.quantity - 1,
      });
      if (error) onError(error);
    });

  return (
    <div className="flex h-9 items-center rounded-full border">
      <Button
        variant="ghost"
        size="icon-sm"
        className="rounded-full"
        aria-label="Reduce item quantity"
        onClick={() => change("minus")}
      >
        <Minus />
      </Button>
      <span className="w-7 text-center text-sm tabular-nums" aria-live="polite">
        {item.quantity}
      </span>
      <Button
        variant="ghost"
        size="icon-sm"
        className="rounded-full"
        aria-label="Increase item quantity"
        title={atStockLimit ? "No more in stock" : undefined}
        disabled={atStockLimit}
        onClick={() => change("plus")}
      >
        <Plus />
      </Button>
    </div>
  );
}

export function RemoveItemButton({
  item,
  updateCartItem,
  onError,
}: {
  item: CartLine;
  updateCartItem: UpdateCartItem;
  onError: (message: string | null) => void;
}) {
  const [, start] = useTransition();

  // The cart list then offers the line back (see RemovedLineNotice).
  const remove = () =>
    start(async () => {
      onError(null);
      updateCartItem(item.sku, "delete");
      const error = await removeItem(item.sku);

      if (error) {
        onError(error);
        return;
      }
      useUi.getState().setRemovedLine(item);
    });

  return (
    <Button
      variant="ghost"
      size="icon-sm"
      className="rounded-full text-muted-foreground hover:text-destructive"
      aria-label={`Remove ${item.product.title}`}
      onClick={remove}
    >
      <Trash2 />
    </Button>
  );
}
