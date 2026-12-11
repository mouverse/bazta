"use client";

import { useUi } from "@/lib/stores/ui";
import { cn } from "@/lib/utils";
import { Undo2 } from "lucide-react";
import { useEffect, useState, useTransition } from "react";
import { updateItemQuantity } from "./actions";

const UNDO_MS = 8000;

/**
 * "Removed X · Undo", shown in the cart list for a few seconds after a line
 * is removed. Lives where the line was, so the way back is right there.
 */
export function RemovedLineNotice({ className }: { className?: string }) {
  const line = useUi((s) => s.removedLine);
  const setRemovedLine = useUi((s) => s.setRemovedLine);
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!line) return;
    setError(null);
    const timer = window.setTimeout(() => setRemovedLine(null), UNDO_MS);
    return () => window.clearTimeout(timer);
  }, [line, setRemovedLine]);

  if (!line) return null;

  const undo = () =>
    start(async () => {
      const message = await updateItemQuantity({
        sku: line.sku,
        quantity: line.quantity,
      });
      if (message) setError(message);
      else setRemovedLine(null);
    });

  return (
    <div
      role="status"
      className={cn(
        "flex items-center gap-3 rounded-xl bg-muted px-4 py-3 text-sm",
        className,
      )}
    >
      <span className="min-w-0 grow">
        <span className="line-clamp-1">
          Removed <span className="font-medium">{line.product.title}</span>
        </span>
        {error ? (
          <span className="block text-xs text-destructive">{error}</span>
        ) : null}
      </span>
      <button
        type="button"
        onClick={undo}
        disabled={pending}
        className="flex shrink-0 items-center gap-1.5 font-medium text-primary hover:underline disabled:opacity-50"
      >
        <Undo2 className="size-4" />
        Undo
      </button>
    </div>
  );
}
