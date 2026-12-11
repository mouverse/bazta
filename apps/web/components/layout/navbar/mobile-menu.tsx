"use client";

import type { CategorySummary } from "@bazta/types";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useUi } from "@/lib/stores/ui";
import { ChevronRight, Menu, Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

export function MobileMenu({ categories }: { categories: CategorySummary[] }) {
  const [open, setOpen] = useState(false);
  const total = categories.reduce((sum, c) => sum + c.count, 0);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon-lg"
          className="rounded-full lg:hidden"
          aria-label="Open menu"
        >
          <Menu />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-full gap-0 sm:max-w-sm">
        <div className="border-b p-5 pr-12">
          <SheetTitle className="text-lg">Shop</SheetTitle>
          <SheetDescription>
            {total} products in {categories.length} categories
          </SheetDescription>
        </div>
        <div className="flex flex-col gap-5 overflow-y-auto p-5">
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              // Let the sheet hand focus back before the dialog takes it.
              setTimeout(() => useUi.getState().setSearchOpen(true), 150);
            }}
            className="flex h-11 items-center gap-2.5 rounded-full border px-4 text-left text-sm text-muted-foreground"
          >
            <Search className="size-4" />
            Search products…
          </button>

          <ul className="flex flex-col">
            <li>
              <SheetClose asChild>
                <Link
                  href="/search"
                  className="flex items-center justify-between border-b py-3 text-base font-medium"
                >
                  All products
                  <span className="flex items-center gap-2 text-sm text-muted-foreground tabular-nums">
                    {total} <ChevronRight className="size-4" />
                  </span>
                </Link>
              </SheetClose>
            </li>
            {categories.map((category) => (
              <li key={category.handle}>
                <SheetClose asChild>
                  <Link
                    href={`/search/${category.handle}`}
                    className="flex items-center gap-3 border-b py-3"
                  >
                    <span className="flex -space-x-3">
                      {category.images.slice(0, 2).map((src) => (
                        <span
                          key={src}
                          className="relative size-11 overflow-hidden rounded-lg border-2 border-background bg-photo"
                        >
                          <Image
                            src={src}
                            alt=""
                            fill
                            sizes="44px"
                            className="object-contain p-1 mix-blend-multiply"
                          />
                        </span>
                      ))}
                    </span>
                    <span className="grow text-base font-medium">
                      {category.title}
                    </span>
                    <span className="flex items-center gap-2 text-sm text-muted-foreground tabular-nums">
                      {category.count} <ChevronRight className="size-4" />
                    </span>
                  </Link>
                </SheetClose>
              </li>
            ))}
          </ul>

          <SheetClose asChild>
            <Link
              href="/cart"
              className="rounded-xl bg-member-soft p-4 text-sm text-member"
            >
              <span className="font-semibold">
                Member prices on everything.
              </span>{" "}
              Turn membership on in your cart.
            </Link>
          </SheetClose>
        </div>
      </SheetContent>
    </Sheet>
  );
}
