import type { Product } from "@bazta/types";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { memberSavingPercent } from "lib/bazta/pricing";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ProductPrice } from "./product-price";
import { QuickAdd, QuickAddFallback } from "./quick-add";

export function ProductCard({
  product,
  priority,
  sizes = "(min-width: 1280px) 22vw, (min-width: 768px) 30vw, 50vw",
}: {
  product: Product;
  priority?: boolean;
  sizes?: string;
}) {
  const href = `/product/${product.handle}`;
  const soldOut = product.stock === 0;
  const saving = memberSavingPercent(product);

  return (
    <article className="group/card flex flex-col gap-3">
      <div className="relative" data-fly-source="">
        <Link
          href={href}
          prefetch={true}
          className="relative block aspect-square overflow-hidden rounded-2xl bg-photo"
        >
          <Image
            src={product.featuredImage.url}
            alt={product.featuredImage.altText || product.title}
            fill
            sizes={sizes}
            priority={priority}
            className={cn(
              "object-contain p-[12%] mix-blend-multiply transition-transform duration-500 ease-out group-hover/card:scale-105",
              soldOut && "opacity-40 grayscale",
            )}
          />
        </Link>
        <div className="pointer-events-none absolute left-2.5 top-2.5 flex flex-col gap-1.5">
          {soldOut ? (
            <Badge variant="secondary">Sold out</Badge>
          ) : saving > 0 ? (
            <Badge className="bg-member text-member-foreground">
              −{saving}% for members
            </Badge>
          ) : null}
        </div>
        {soldOut ? null : (
          <div className="absolute bottom-2.5 right-2.5">
            <Suspense fallback={<QuickAddFallback />}>
              <QuickAdd product={product} />
            </Suspense>
          </div>
        )}
      </div>
      <Link href={href} className="flex flex-col gap-1.5 px-0.5">
        {product.brand ? (
          <span className="text-xs uppercase tracking-wide text-muted-foreground">
            {product.brand}
          </span>
        ) : null}
        <h3 className="line-clamp-2 text-sm leading-snug font-medium underline-offset-4 group-hover/card:underline">
          {product.title}
        </h3>
        <ProductPrice product={product} />
      </Link>
    </article>
  );
}

export function ProductGrid({
  products,
  className,
}: {
  products: Product[];
  className?: string;
}) {
  return (
    <ul
      className={cn(
        "grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 xl:grid-cols-4",
        className,
      )}
    >
      {products.map((product, i) => (
        <li key={product.sku}>
          <ProductCard product={product} priority={i < 4} />
        </li>
      ))}
    </ul>
  );
}
