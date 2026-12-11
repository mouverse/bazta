import { Separator } from "@/components/ui/separator";
import { CheckoutForm } from "components/checkout/checkout-form";
import Price from "components/price";
import { getCart } from "lib/bazta/cart";
import Image from "next/image";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PageTransition } from "components/page-transition";

export const metadata = {
  title: "Checkout",
  robots: { index: false },
};

async function Checkout({
  searchParams,
}: {
  searchParams: Promise<{ cancelled?: string }>;
}) {
  const [cart, { cancelled }] = await Promise.all([getCart(), searchParams]);
  if (!cart.lines.length) redirect("/cart");

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_400px] lg:gap-12">
      <section className="rounded-2xl border bg-card p-6 md:p-8">
        <h2 className="mb-1 text-lg font-semibold">Delivery details</h2>
        <p className="mb-6 text-sm text-muted-foreground">
          No account needed. We use these to deliver your order and call you if
          we need to.
        </p>
        <CheckoutForm
          notice={
            cancelled
              ? "Payment was cancelled. Your cart is still here when you're ready."
              : undefined
          }
        />
      </section>

      <aside className="flex h-fit flex-col gap-4 rounded-2xl border bg-card p-6 lg:sticky lg:top-28">
        <h2 className="text-lg font-semibold">
          Your order ({cart.totalQuantity})
        </h2>
        <ul className="flex flex-col gap-3">
          {cart.lines.map((line) => (
            <li key={line.sku} className="flex items-center gap-3 text-sm">
              <span className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-photo">
                <Image
                  src={line.product.featuredImage.url}
                  alt=""
                  fill
                  sizes="56px"
                  className="object-contain p-1 mix-blend-multiply"
                />
              </span>
              <span className="line-clamp-2 grow">
                {line.quantity} × {line.product.title}
              </span>
              <Price
                className="shrink-0"
                amount={line.lineTotal}
                currencyCode={cart.currencyCode}
              />
            </li>
          ))}
        </ul>
        <Separator />
        <div className="flex flex-col gap-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Subtotal</span>
            <Price amount={cart.subtotal} currencyCode={cart.currencyCode} />
          </div>
          {cart.isMember && cart.memberSavings > 0 ? (
            <div className="flex justify-between text-member">
              <span>Member savings</span>
              <span className="flex">
                −
                <Price
                  amount={cart.memberSavings}
                  currencyCode={cart.currencyCode}
                />
              </span>
            </div>
          ) : null}
          <div className="mt-1 flex items-baseline justify-between text-base font-semibold">
            <span>Total</span>
            <Price amount={cart.total} currencyCode={cart.currencyCode} />
          </div>
        </div>
      </aside>
    </div>
  );
}

export default function CheckoutPage(props: {
  searchParams: Promise<{ cancelled?: string }>;
}) {
  return (
    <PageTransition>
      <div className="mx-auto max-w-screen-2xl px-4 pt-6 lg:px-6">
        <h1 className="mb-6 text-3xl font-semibold tracking-tight md:text-4xl">
          Checkout
        </h1>
        <Suspense
          fallback={<div className="h-96 animate-pulse rounded-2xl bg-muted" />}
        >
          <Checkout searchParams={props.searchParams} />
        </Suspense>
      </div>
    </PageTransition>
  );
}
