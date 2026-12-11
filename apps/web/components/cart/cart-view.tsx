"use client";

import { Button } from "@/components/ui/button";
import { ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useCart } from "./cart-context";
import { CartLineItem } from "./cart-line-item";
import { CartSummary } from "./cart-summary";
import { MembershipToggle } from "./membership-toggle";
import { RemovedLineNotice } from "./removed-line-notice";

// Full-page cart (/cart). Calls useCart once so the membership toggle, lines
// and totals all share the same optimistic state.
export function CartView() {
  const { cart, updateCartItem, setMember } = useCart();

  if (cart.lines.length === 0) {
    return (
      <div className="flex flex-col gap-4">
        <RemovedLineNotice />
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed py-20 text-center">
          <span className="grid size-16 place-items-center rounded-full bg-muted">
            <ShoppingBag className="size-7 text-muted-foreground" />
          </span>
          <div>
            <p className="text-xl font-semibold">Your cart is empty</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Find something you like and it will show up here.
            </p>
          </div>
          <Button asChild className="rounded-full">
            <Link href="/search">Browse products</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_400px] lg:gap-12">
      <section>
        <RemovedLineNotice className="mb-2" />
        <ul>
          {cart.lines.map((item) => (
            <CartLineItem
              key={item.sku}
              item={item}
              isMember={cart.isMember}
              currencyCode={cart.currencyCode}
              updateCartItem={updateCartItem}
              size="lg"
            />
          ))}
        </ul>
      </section>
      <aside className="flex h-fit flex-col gap-5 rounded-2xl border bg-card p-6 lg:sticky lg:top-28">
        <h2 className="text-lg font-semibold">Order summary</h2>
        <MembershipToggle cart={cart} setMember={setMember} />
        <CartSummary cart={cart} />
      </aside>
    </div>
  );
}
