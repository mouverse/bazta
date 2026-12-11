import type { Product } from "@bazta/types";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { AddToCart, AddToCartFallback } from "components/cart/add-to-cart";
import Price from "components/price";
import { memberSaving, memberSavingPercent } from "lib/bazta/pricing";
import { BadgePercent, CreditCard, RotateCcw, Truck } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

function StockStatus({ stock }: { stock: number }) {
  if (stock === 0) {
    return <Badge variant="destructive">Sold out</Badge>;
  }

  return (
    <span className="flex items-center gap-2 text-sm font-medium">
      <span className="size-2 rounded-full bg-member" aria-hidden="true" />
      In stock
      {stock <= 5 ? (
        <span className="text-amber-600 dark:text-amber-500">
          · only {stock} left
        </span>
      ) : null}
    </span>
  );
}

const promises = [
  { icon: Truck, text: "Delivery in 3–7 business days" },
  { icon: RotateCcw, text: "30-day returns" },
  { icon: CreditCard, text: "Secure checkout with Stripe" },
];

export function ProductDescription({ product }: { product: Product }) {
  const saving = memberSaving(product);
  const savingPercent = memberSavingPercent(product);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        {product.brand ? (
          <p className="text-sm uppercase tracking-wide text-muted-foreground">
            {product.brand}
          </p>
        ) : null}
        <h1 className="text-2xl font-semibold tracking-tight text-balance md:text-3xl">
          {product.title}
        </h1>
        <StockStatus stock={product.stock} />
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border p-5">
        <div className="flex items-baseline justify-between gap-4">
          <span className="text-sm text-muted-foreground">Regular price</span>
          <Price
            className="text-xl font-semibold tabular-nums"
            amount={product.regularPrice}
            currencyCode={product.currencyCode}
          />
        </div>
        <div className="flex items-center justify-between gap-4 rounded-xl bg-member-soft px-4 py-3 text-member">
          <span className="flex items-center gap-2 text-sm font-medium">
            <BadgePercent className="size-4" /> Member price
          </span>
          <span className="flex items-baseline gap-2">
            {saving > 0 ? (
              <span className="text-xs font-medium">−{savingPercent}%</span>
            ) : null}
            <Price
              className="text-2xl font-semibold tabular-nums"
              amount={product.memberPrice}
              currencyCode={product.currencyCode}
            />
          </span>
        </div>
        <p className="text-xs text-muted-foreground">
          {saving > 0 ? (
            <>
              Members save{" "}
              <Price amount={saving} currencyCode={product.currencyCode} />
              .{" "}
            </>
          ) : null}
          Turn membership on in your{" "}
          <Link href="/cart" className="text-foreground underline">
            cart
          </Link>{" "}
          to pay member prices.
        </p>
      </div>

      <Suspense fallback={<AddToCartFallback />}>
        <AddToCart product={product} />
      </Suspense>

      <ul className="flex flex-col gap-2.5 text-sm text-muted-foreground">
        {promises.map(({ icon: Icon, text }) => (
          <li key={text} className="flex items-center gap-2.5">
            <Icon className="size-4 shrink-0" /> {text}
          </li>
        ))}
      </ul>

      <Accordion type="multiple" defaultValue={["description"]}>
        <AccordionItem value="description">
          <AccordionTrigger>Description</AccordionTrigger>
          <AccordionContent className="leading-relaxed text-muted-foreground">
            {product.description}
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="specs">
          <AccordionTrigger>Specifications</AccordionTrigger>
          <AccordionContent>
            <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
              {product.specs.map((spec) => (
                <div key={spec.name} className="contents">
                  <dt className="text-muted-foreground">{spec.name}</dt>
                  <dd>{spec.value}</dd>
                </div>
              ))}
              <dt className="text-muted-foreground">SKU</dt>
              <dd>{product.sku}</dd>
              {product.gtin ? (
                <>
                  <dt className="text-muted-foreground">EAN</dt>
                  <dd>{product.gtin}</dd>
                </>
              ) : null}
            </dl>
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="delivery">
          <AccordionTrigger>Delivery & returns</AccordionTrigger>
          <AccordionContent className="leading-relaxed text-muted-foreground">
            Orders ship within 1–2 business days and arrive in 3–7 business
            days. You can return unused items within 30 days.
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}
