"use client";

import type { CartLine } from "@bazta/types";
import { cn } from "@/lib/utils";
import { Money } from "components/money";
import Price from "components/price";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { QuantityStepper, RemoveItemButton } from "./quantity-stepper";

export function CartLineItem({
  item,
  isMember,
  currencyCode,
  updateCartItem,
  size = "sm",
}: {
  item: CartLine;
  isMember: boolean;
  currencyCode: string;
  updateCartItem: (sku: string, type: "plus" | "minus" | "delete") => void;
  size?: "sm" | "lg";
}) {
  const [error, setError] = useState<string | null>(null);
  const href = `/product/${item.product.handle}`;
  const memberPriced =
    isMember && item.product.memberPrice < item.product.regularPrice;

  return (
    <li
      className={cn(
        "grid items-start gap-4 border-b py-4 last:border-b-0",
        size === "lg"
          ? "grid-cols-[96px_1fr] sm:grid-cols-[128px_1fr]"
          : "grid-cols-[72px_1fr]",
      )}
    >
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden="true"
        className="relative block aspect-square overflow-hidden rounded-xl bg-photo"
      >
        <Image
          src={item.product.featuredImage.url}
          alt=""
          fill
          sizes={size === "lg" ? "128px" : "72px"}
          className="object-contain p-2 mix-blend-multiply"
        />
      </Link>
      <div className="flex min-w-0 flex-col gap-2">
        <div className="flex items-start justify-between gap-3">
          <Link
            href={href}
            className={cn(
              "line-clamp-2 font-medium leading-snug hover:underline",
              size === "lg" ? "text-base" : "text-sm",
            )}
          >
            {item.product.title}
          </Link>
          <Money
            className="shrink-0 text-sm font-semibold"
            amount={item.lineTotal}
            currencyCode={currencyCode}
          />
        </div>
        <p className="text-xs text-muted-foreground">
          <Price amount={item.unitPrice} currencyCode={currencyCode} /> each
          {memberPriced ? (
            <span className="ml-1.5 font-medium text-member">member price</span>
          ) : null}
        </p>
        <div className="flex items-center justify-between">
          <QuantityStepper
            item={item}
            updateCartItem={updateCartItem}
            onError={setError}
          />
          <RemoveItemButton
            item={item}
            updateCartItem={updateCartItem}
            onError={setError}
          />
        </div>
        {error ? (
          <p role="alert" className="text-xs text-destructive">
            {error}
          </p>
        ) : null}
      </div>
    </li>
  );
}
