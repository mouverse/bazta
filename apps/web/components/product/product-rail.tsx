import type { Product } from "@bazta/types";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { ProductCard } from "./product-card";

export function ProductRail({
  title,
  description,
  products,
  href,
}: {
  title: string;
  description?: string;
  products: Product[];
  href?: string;
}) {
  if (products.length === 0) return null;

  return (
    <section className="flex flex-col gap-6">
      <Carousel opts={{ align: "start", dragFree: true }} className="w-full">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">
              {title}
            </h2>
            {description ? (
              <p className="mt-1 text-sm text-muted-foreground">
                {description}
              </p>
            ) : null}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {href ? (
              <Link
                href={href}
                className="flex items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline"
              >
                View all <ArrowRight className="size-4" />
              </Link>
            ) : null}
            <div className="hidden gap-2 md:flex">
              <CarouselPrevious className="static translate-y-0" />
              <CarouselNext className="static translate-y-0" />
            </div>
          </div>
        </div>
        <CarouselContent>
          {products.map((product) => (
            <CarouselItem
              key={product.sku}
              className="basis-[62%] sm:basis-1/3 lg:basis-1/4 xl:basis-1/5"
            >
              <ProductCard
                product={product}
                sizes="(min-width: 1280px) 18vw, (min-width: 1024px) 23vw, (min-width: 640px) 31vw, 60vw"
              />
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
    </section>
  );
}
