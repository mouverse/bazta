"use client";

import type { ProductImage } from "@bazta/types";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";
import { cn } from "@/lib/utils";
import Image from "next/image";
import { useEffect, useState } from "react";

export function Gallery({ images }: { images: ProductImage[] }) {
  const [api, setApi] = useState<CarouselApi>();
  const [selected, setSelected] = useState(0);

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
    <div className="flex flex-col gap-3">
      <Carousel setApi={setApi} opts={{ loop: images.length > 1 }}>
        <CarouselContent className="ml-0">
          {images.map((image, i) => (
            <CarouselItem key={image.url} className="pl-0">
              <div
                data-fly-source={i === selected ? "main" : undefined}
                className="relative aspect-square max-h-[min(75vh,720px)] w-full overflow-hidden rounded-3xl bg-photo"
              >
                <Image
                  src={image.url}
                  alt={image.altText}
                  fill
                  priority={i === 0}
                  sizes="(min-width: 1024px) 55vw, 100vw"
                  className="object-contain p-[8%] mix-blend-multiply"
                />
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        {images.length > 1 ? (
          <>
            <CarouselPrevious className="left-3 size-10 bg-background/80 backdrop-blur" />
            <CarouselNext className="right-3 size-10 bg-background/80 backdrop-blur" />
          </>
        ) : null}
      </Carousel>

      {images.length > 1 ? (
        <ul className="no-scrollbar flex gap-2 overflow-x-auto">
          {images.map((image, i) => (
            <li key={image.url} className="shrink-0">
              <button
                type="button"
                aria-label={`Show image ${i + 1}`}
                aria-current={i === selected}
                onClick={() => api?.scrollTo(i)}
                className={cn(
                  "relative block size-20 overflow-hidden rounded-xl border-2 bg-photo transition-colors",
                  i === selected
                    ? "border-primary"
                    : "border-transparent hover:border-border",
                )}
              >
                <Image
                  src={image.url}
                  alt=""
                  fill
                  sizes="80px"
                  className="object-contain p-1.5 mix-blend-multiply"
                />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
