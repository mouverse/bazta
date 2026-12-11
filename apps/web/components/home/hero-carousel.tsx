"use client";

import type { Product } from "@bazta/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";
import { cn } from "@/lib/utils";
import { ProductPrice } from "components/product/product-price";
import Autoplay from "embla-carousel-autoplay";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

type Slide = { product: Product; categoryTitle: string };

export function HeroCarousel({ slides }: { slides: Slide[] }) {
  const [api, setApi] = useState<CarouselApi>();
  const [selected, setSelected] = useState(0);
  const autoplay = useRef(
    Autoplay({ delay: 6000, stopOnInteraction: true, stopOnMouseEnter: true }),
  );

  useEffect(() => {
    if (!api) return;
    const onSelect = () => setSelected(api.selectedScrollSnap());
    onSelect();
    api.on("select", onSelect);
    return () => {
      api.off("select", onSelect);
    };
  }, [api]);

  return (
    <Carousel
      setApi={setApi}
      opts={{ loop: true }}
      plugins={[autoplay.current]}
      aria-label="Featured products"
    >
      <CarouselContent>
        {slides.map(({ product, categoryTitle }, i) => (
          <CarouselItem key={product.sku}>
            <article className="grid overflow-hidden rounded-3xl bg-muted md:grid-cols-2">
              <div className="order-2 flex flex-col justify-center gap-5 p-6 sm:p-10 md:order-1 lg:p-14">
                <Badge variant="outline" className="bg-background">
                  {categoryTitle}
                </Badge>
                <h2 className="line-clamp-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl lg:text-5xl">
                  {product.title}
                </h2>
                <ProductPrice product={product} size="lg" />
                <div className="flex flex-wrap gap-2">
                  <Button asChild size="lg" className="h-11 rounded-full px-6">
                    <Link href={`/product/${product.handle}`}>Shop now</Link>
                  </Button>
                  <Button
                    asChild
                    size="lg"
                    variant="outline"
                    className="h-11 rounded-full px-6"
                  >
                    <Link href={`/search/${product.category}`}>
                      Browse {categoryTitle}
                    </Link>
                  </Button>
                </div>
              </div>
              <Link
                href={`/product/${product.handle}`}
                tabIndex={-1}
                aria-hidden="true"
                className="relative order-1 m-3 aspect-[4/3] overflow-hidden rounded-2xl bg-photo md:order-2 md:aspect-auto md:min-h-[440px]"
              >
                <Image
                  src={product.featuredImage.url}
                  alt=""
                  fill
                  priority={i === 0}
                  sizes="(min-width: 768px) 50vw, 100vw"
                  className="object-contain p-[10%] mix-blend-multiply"
                />
              </Link>
            </article>
          </CarouselItem>
        ))}
      </CarouselContent>

      <div className="mt-4 flex items-center justify-between">
        <div className="flex gap-1.5">
          {slides.map((slide, i) => (
            <button
              key={slide.product.sku}
              type="button"
              aria-label={`Show slide ${i + 1}`}
              aria-current={i === selected}
              onClick={() => api?.scrollTo(i)}
              className={cn(
                "h-1.5 rounded-full bg-foreground/20 transition-all",
                i === selected
                  ? "w-8 bg-foreground"
                  : "w-3 hover:bg-foreground/40",
              )}
            />
          ))}
        </div>
        <div className="flex gap-2">
          <CarouselPrevious className="static translate-y-0" />
          <CarouselNext className="static translate-y-0" />
        </div>
      </div>
    </Carousel>
  );
}
