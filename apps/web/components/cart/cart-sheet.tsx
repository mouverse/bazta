"use client";

import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useUi } from "@/lib/stores/ui";
import { ShoppingBag } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect } from "react";
import { useCart } from "./cart-context";
import { CartLineItem } from "./cart-line-item";
import { CartSummary } from "./cart-summary";
import { MembershipToggle } from "./membership-toggle";
import { RemovedLineNotice } from "./removed-line-notice";

/** The sheet lives in the layout, so close it whenever the page changes. */
function CloseOnNavigate() {
  const pathname = usePathname();
  useEffect(() => {
    useUi.getState().setCartOpen(false);
  }, [pathname]);
  return null;
}

export function CartSheet() {
  const open = useUi((s) => s.cartOpen);
  const setOpen = useUi((s) => s.setCartOpen);

  return (
    <>
      <Suspense fallback={null}>
        <CloseOnNavigate />
      </Suspense>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent className="w-full gap-0 p-0 sm:max-w-md">
          <Suspense fallback={null}>
            <CartSheetBody />
          </Suspense>
        </SheetContent>
      </Sheet>
    </>
  );
}

function CartSheetBody() {
  const { cart, updateCartItem, setMember } = useCart();

  return (
    <>
      <SheetHeader className="border-b p-5">
        <SheetTitle className="text-lg">
          Cart{cart.totalQuantity ? ` (${cart.totalQuantity})` : ""}
        </SheetTitle>
        <SheetDescription className="sr-only">
          Items in your cart and checkout.
        </SheetDescription>
      </SheetHeader>
      <RemovedLineNotice className="mx-5 mt-4" />

      {cart.lines.length === 0 ? (
        <div className="flex grow flex-col items-center justify-center gap-4 p-8 text-center">
          <span className="grid size-16 place-items-center rounded-full bg-muted">
            <ShoppingBag className="size-7 text-muted-foreground" />
          </span>
          <div>
            <p className="text-lg font-semibold">Your cart is empty</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Anything you add shows up here, ready for checkout.
            </p>
          </div>
          <Button asChild className="rounded-full">
            <Link href="/search">Start shopping</Link>
          </Button>
        </div>
      ) : (
        <>
          <ScrollArea className="min-h-0 grow">
            <ul className="px-5">
              {cart.lines.map((item) => (
                <CartLineItem
                  key={item.sku}
                  item={item}
                  isMember={cart.isMember}
                  currencyCode={cart.currencyCode}
                  updateCartItem={updateCartItem}
                />
              ))}
            </ul>
          </ScrollArea>
          <SheetFooter className="gap-4 border-t p-5">
            <MembershipToggle cart={cart} setMember={setMember} />
            <CartSummary cart={cart} />
            <Link
              href="/cart"
              className="text-center text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              View full cart
            </Link>
          </SheetFooter>
        </>
      )}
    </>
  );
}
