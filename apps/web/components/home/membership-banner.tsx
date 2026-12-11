import type { Product } from "@bazta/types";
import { Button } from "@/components/ui/button";
import { memberSavingPercent } from "lib/bazta/pricing";
import { SITE_NAME } from "lib/constants";
import Link from "next/link";

export function MembershipBanner({ products }: { products: Product[] }) {
  const percents = products.map(memberSavingPercent);
  const maxSaving = Math.max(0, ...percents);
  const avgSaving = Math.round(
    percents.reduce((sum, p) => sum + p, 0) / Math.max(1, percents.length),
  );

  const stats = [
    { value: `${maxSaving}%`, label: "biggest member saving" },
    { value: `${avgSaving}%`, label: "average member saving" },
    { value: `${products.length}`, label: "products with a member price" },
  ];

  return (
    <section className="grid gap-8 rounded-3xl bg-member p-8 text-member-foreground md:grid-cols-[1fr_auto] md:items-center md:p-12">
      <div className="flex flex-col gap-4">
        <p className="text-sm font-medium opacity-80">{SITE_NAME} membership</p>
        <h2 className="max-w-xl text-3xl font-semibold tracking-tight text-balance md:text-4xl">
          Members pay less on everything
        </h2>
        <p className="max-w-lg opacity-85">
          Every product has a member price. Turn membership on in your cart and
          the whole order switches to member prices.
        </p>
        <Button
          asChild
          size="lg"
          className="h-11 w-fit rounded-full bg-member-foreground px-6 text-member hover:bg-member-foreground/90"
        >
          <Link href="/search">Start saving</Link>
        </Button>
      </div>
      <dl className="grid grid-cols-3 gap-6 md:grid-cols-1 md:gap-5 md:text-right">
        {stats.map((stat) => (
          <div key={stat.label}>
            <dt className="sr-only">{stat.label}</dt>
            <dd className="text-3xl font-semibold tracking-tight md:text-5xl">
              {stat.value}
            </dd>
            <dd className="text-xs opacity-80 md:text-sm">{stat.label}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
