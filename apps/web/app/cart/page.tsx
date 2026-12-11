import { CartView } from "components/cart/cart-view";
import { Suspense } from "react";
import { PageTransition } from "components/page-transition";

export const metadata = {
  title: "Cart",
  robots: { index: false },
};

export default function CartPage() {
  return (
    <PageTransition>
      <>
        <div className="mx-auto max-w-screen-2xl px-4 pt-6 lg:px-6">
          <h1 className="mb-6 text-3xl font-semibold tracking-tight md:text-4xl">
            Cart
          </h1>
          <Suspense
            fallback={
              <div className="h-64 animate-pulse rounded-2xl bg-muted" />
            }
          >
            <CartView />
          </Suspense>
        </div>
      </>
    </PageTransition>
  );
}
