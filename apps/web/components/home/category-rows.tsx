import type { CategorySummary } from "@bazta/types";
import { cn } from "@/lib/utils";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

// Soft tints taken around the logo's blue and yellow, one per tile in turn.
const tints = [
  "bg-[oklch(0.94_0.04_254)] dark:bg-[oklch(0.28_0.05_254)]",
  "bg-[oklch(0.96_0.07_98)] dark:bg-[oklch(0.3_0.05_90)]",
  "bg-[oklch(0.95_0.04_165)] dark:bg-[oklch(0.28_0.04_165)]",
  "bg-[oklch(0.95_0.04_55)] dark:bg-[oklch(0.3_0.04_55)]",
  "bg-[oklch(0.95_0.03_300)] dark:bg-[oklch(0.28_0.04_300)]",
  "bg-[oklch(0.95_0.03_220)] dark:bg-[oklch(0.28_0.04_220)]",
];

// Resting and hover poses for up to three photo cards, back to front.
const poses = [
  "right-[34%] bottom-[10%] -rotate-12 group-hover:right-[44%] group-hover:-rotate-[18deg]",
  "right-[19%] bottom-[16%] rotate-0 group-hover:-translate-y-3",
  "right-[4%] bottom-[8%] rotate-12 group-hover:right-[-2%] group-hover:rotate-[18deg]",
];

/**
 * Which tiles span two columns so every row is full. With three columns, a
 * remainder of one widens the first and last tile (wide · 1, then 1 · wide),
 * a remainder of two widens the last. With two columns, an odd count widens
 * the last.
 */
function wideTiles(count: number) {
  const last = count - 1;
  const rest = count % 3;
  return {
    desktop: (i: number) =>
      (rest === 1 && count > 1 && (i === 0 || i === last)) ||
      (rest === 2 && i === last),
    phone: (i: number) => count % 2 === 1 && i === last,
  };
}

/** Tinted category tiles with a hand of product photos that fans out on hover. */
export function CategoryRows({
  categories,
}: {
  categories: CategorySummary[];
}) {
  const wide = wideTiles(categories.length);

  return (
    <nav
      aria-label="Shop by category"
      className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-3"
    >
      {categories.map((category, i) => {
        const wideDesktop = wide.desktop(i);
        const widePhone = wide.phone(i);

        return (
          <Link
            key={category.handle}
            href={`/search/${category.handle}`}
            prefetch={true}
            className={cn(
              "group relative isolate flex flex-col overflow-hidden rounded-3xl p-4 transition-shadow duration-300 hover:shadow-lg md:p-6",
              // Alone in its row on phones: full width, kept short. (One
              // aspect per breakpoint: cn does not resolve conflicts.)
              widePhone
                ? "col-span-2 aspect-[2/1] sm:aspect-[8/3]"
                : "aspect-[4/5] sm:aspect-[4/3]",
              // Shares its row on desktop: the tile beside it sets the height.
              wideDesktop
                ? "lg:col-span-2 lg:aspect-auto"
                : widePhone && "lg:col-span-1 lg:aspect-[4/3]",
              tints[i % tints.length],
            )}
          >
            <span className="flex items-start justify-between gap-3">
              <span className="flex flex-col gap-1">
                <span className="text-lg font-semibold tracking-tight text-balance sm:text-2xl lg:text-3xl">
                  {category.title}
                </span>
                <span className="text-xs text-foreground/60 tabular-nums sm:text-sm">
                  {category.count} products
                </span>
                {/* Wide tiles have room to say what is inside. */}
                {category.description ? (
                  <span
                    className={cn(
                      "mt-2 hidden max-w-xs text-sm text-foreground/70 text-pretty",
                      widePhone && "sm:block",
                      wideDesktop ? "lg:block" : "lg:hidden",
                    )}
                  >
                    {category.description}
                  </span>
                ) : null}
              </span>
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-background/70 transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground md:size-11">
                <ArrowRight className="size-4 transition-transform duration-300 group-hover:-rotate-45 md:size-5" />
              </span>
            </span>

            {/* On a wide tile the fan keeps its size, in the right half. */}
            <span
              aria-hidden="true"
              className={cn(
                "relative -z-10 grow",
                widePhone && "ml-auto w-1/2",
                wideDesktop
                  ? "lg:ml-auto lg:w-1/2"
                  : widePhone && "lg:ml-0 lg:w-full",
              )}
            >
              {category.images.slice(0, 3).map((src, j, list) => (
                <span
                  key={src}
                  className={cn(
                    "absolute aspect-square w-[44%] overflow-hidden rounded-2xl bg-photo shadow-md ring-1 ring-black/5 transition-all duration-500 ease-out sm:w-[34%]",
                    // With fewer than three photos, keep the front-most poses.
                    poses[j + (poses.length - list.length)],
                  )}
                >
                  <Image
                    src={src}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 12vw, (min-width: 640px) 17vw, 22vw"
                    className="object-contain p-2 mix-blend-multiply"
                  />
                </span>
              ))}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
