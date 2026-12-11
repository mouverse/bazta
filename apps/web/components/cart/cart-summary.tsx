"use client";

import type { Cart } from "@bazta/types";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Money } from "components/money";
import { Lock } from "lucide-react";
import Link from "next/link";

export function CartSummary({ cart }: { cart: Cart }) {
  return (
    <div className="flex flex-col gap-3 text-sm">
      <div className="flex justify-between">
        <span className="text-muted-foreground">Subtotal</span>
        <Money amount={cart.subtotal} currencyCode={cart.currencyCode} />
      </div>
      {cart.isMember && cart.memberSavings > 0 ? (
        <div className="flex justify-between text-member">
          <span>Member savings</span>
          <span>
            −
            <Money
              amount={cart.memberSavings}
              currencyCode={cart.currencyCode}
            />
          </span>
        </div>
      ) : null}
      <div className="flex justify-between">
        <span className="text-muted-foreground">Shipping</span>
        <span className="text-muted-foreground">Calculated at checkout</span>
      </div>
      <Separator />
      <div className="flex items-baseline justify-between">
        <span className="font-semibold">Total</span>
        <Money
          className="text-xl font-semibold"
          amount={cart.total}
          currencyCode={cart.currencyCode}
        />
      </div>
      <Button
        asChild
        size="lg"
        className="mt-1 h-12 w-full rounded-full text-base"
      >
        <Link href="/checkout">Checkout</Link>
      </Button>
      <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
        <Lock className="size-3" /> Secure checkout by Stripe
      </p>
    </div>
  );
}
