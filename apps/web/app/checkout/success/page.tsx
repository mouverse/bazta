import { Button } from "@/components/ui/button";
import { CircleCheck } from "lucide-react";
import Price from "components/price";
import { getOrder } from "lib/bazta/orders";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PageTransition } from "components/page-transition";

export const metadata = {
  title: "Order confirmed",
  robots: { index: false },
};

async function OrderSummary({
  searchParams,
}: {
  searchParams: Promise<{ order?: string }>;
}) {
  const { order: orderId } = await searchParams;
  if (!orderId) redirect("/");

  const order = await getOrder(orderId);
  if (!order) redirect("/");

  const paid = order.status === "PAID";
  const { customer, currencyCode } = order;

  return (
    <div className="mx-auto max-w-xl rounded-3xl border bg-card p-8 md:p-12">
      <CircleCheck className="size-12 text-member" />
      <h1 className="mt-4 text-3xl font-bold">
        {paid ? "Thank you for your order!" : "Payment is processing"}
      </h1>
      <p className="mt-2 text-muted-foreground">
        Order #{order.number}.{" "}
        {paid
          ? `We'll call ${customer.phone} when it's on the way.`
          : "We'll confirm it as soon as the payment goes through."}
      </p>

      <ul className="mt-8 divide-y border-y">
        {order.items.map((item) => (
          <li
            key={item.sku}
            className="flex justify-between gap-4 py-3 text-sm"
          >
            <span>
              {item.quantity} × {item.title}
            </span>
            <Price amount={item.lineTotal} currencyCode={currencyCode} />
          </li>
        ))}
      </ul>

      {order.isMember && order.memberSavings > 0 ? (
        <p className="mt-4 text-sm text-member">
          Member prices applied. You saved{" "}
          <Price
            className="inline"
            amount={order.memberSavings}
            currencyCode={currencyCode}
          />
          .
        </p>
      ) : null}

      <div className="mt-4 flex justify-between text-lg font-semibold">
        <span>{paid ? "Total paid" : "Total"}</span>
        <Price amount={order.total} currencyCode={currencyCode} />
      </div>

      <div className="mt-8 rounded-2xl bg-muted/50 p-4 text-sm">
        <p className="font-medium">Delivering to</p>
        <p className="mt-1 text-muted-foreground">
          {customer.name}
          <br />
          {customer.address}, {customer.city}
          <br />
          {customer.phone}
        </p>
        {customer.notes ? (
          <p className="mt-2 text-muted-foreground">Note: {customer.notes}</p>
        ) : null}
      </div>

      <Button asChild size="lg" className="mt-8 h-12 w-full rounded-full">
        <Link href="/search">Continue shopping</Link>
      </Button>
    </div>
  );
}

export default function CheckoutSuccessPage(props: {
  searchParams: Promise<{ order?: string }>;
}) {
  return (
    <PageTransition>
      <>
        <div className="px-4 py-12">
          <Suspense
            fallback={
              <div className="mx-auto h-96 max-w-xl animate-pulse rounded-3xl bg-muted" />
            }
          >
            <OrderSummary searchParams={props.searchParams} />
          </Suspense>
        </div>
      </>
    </PageTransition>
  );
}
