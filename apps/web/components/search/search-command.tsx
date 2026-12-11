"use client";

import type { CategorySummary, SearchItem } from "@bazta/types";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { Kbd } from "@/components/ui/kbd";
import { useUi } from "@/lib/stores/ui";
import Price from "components/price";
import Fuse from "fuse.js";
import { categoryIcon } from "@/lib/category-icons";
import { ArrowRight, History } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useHotkeys } from "react-hotkeys-hook";
import { useLocalStorage } from "usehooks-ts";

const MAX_RESULTS = 8;

export function SearchCommand({
  items,
  categories,
}: {
  items: SearchItem[];
  categories: CategorySummary[];
}) {
  const router = useRouter();
  const open = useUi((s) => s.searchOpen);
  const setOpen = useUi((s) => s.setSearchOpen);
  const [query, setQuery] = useState("");
  const [recent, setRecent] = useLocalStorage<string[]>(
    "bazta:recent-searches",
    [],
    { initializeWithValue: false },
  );

  // ⌘K / Ctrl+K anywhere, "/" when not typing in a field.
  useHotkeys(
    "mod+k",
    (event) => {
      event.preventDefault();
      setOpen(!useUi.getState().searchOpen);
    },
    { enableOnFormTags: true },
  );
  useHotkeys(
    "/",
    (event) => {
      event.preventDefault();
      setOpen(true);
    },
    { useKey: true },
  );

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  const fuse = useMemo(
    () =>
      new Fuse(items, {
        keys: [
          { name: "title", weight: 3 },
          { name: "brand", weight: 2 },
          "categoryTitle",
          "sku",
        ],
        threshold: 0.35,
        ignoreLocation: true,
      }),
    [items],
  );

  const term = query.trim();
  const results = term
    ? fuse.search(term, { limit: MAX_RESULTS }).map((r) => r.item)
    : [];

  const go = (href: string, remember = term) => {
    if (remember) {
      setRecent(
        [remember, ...recent.filter((r) => r !== remember)].slice(0, 5),
      );
    }
    setOpen(false);
    router.push(href);
  };

  return (
    <CommandDialog
      open={open}
      onOpenChange={setOpen}
      title="Search products"
      description="Search products, brands and categories"
      className="top-4 sm:top-[12%] sm:max-w-2xl"
    >
      <Command shouldFilter={false}>
        <CommandInput
          placeholder="Search products, brands, categories…"
          value={query}
          onValueChange={setQuery}
        />
        <CommandList className="max-h-[min(60vh,480px)]">
          {term ? (
            <CommandEmpty>
              No products match “{term}”. Try a brand or a category.
            </CommandEmpty>
          ) : null}

          {!term && recent.length > 0 ? (
            <CommandGroup heading="Recent searches">
              {recent.map((item) => (
                <CommandItem
                  key={item}
                  value={`recent:${item}`}
                  onSelect={() => setQuery(item)}
                >
                  <History />
                  {item}
                </CommandItem>
              ))}
            </CommandGroup>
          ) : null}

          {!term ? (
            <CommandGroup heading="Browse categories">
              {categories.map((category) => {
                const Icon = categoryIcon(category.handle);
                return (
                  <CommandItem
                    key={category.handle}
                    value={`category:${category.handle}`}
                    onSelect={() => go(`/search/${category.handle}`, "")}
                  >
                    <Icon />
                    <span className="grow">{category.title}</span>
                    <span className="text-xs text-muted-foreground tabular-nums">
                      {category.count}
                    </span>
                  </CommandItem>
                );
              })}
            </CommandGroup>
          ) : null}

          {results.length > 0 ? (
            <CommandGroup heading="Products">
              {results.map((item) => (
                <CommandItem
                  key={item.sku}
                  value={`product:${item.sku}`}
                  onSelect={() => go(`/product/${item.handle}`)}
                  className="gap-3 py-2"
                >
                  <span className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-photo">
                    <Image
                      src={item.image}
                      alt=""
                      fill
                      sizes="48px"
                      className="object-contain p-1 mix-blend-multiply"
                    />
                  </span>
                  <span className="flex min-w-0 grow flex-col">
                    <span className="truncate font-medium">{item.title}</span>
                    <span className="truncate text-xs text-muted-foreground">
                      {[item.brand, item.categoryTitle]
                        .filter(Boolean)
                        .join(" · ")}
                      {item.stock === 0 ? " · Sold out" : ""}
                    </span>
                  </span>
                  <span className="flex shrink-0 flex-col items-end text-xs">
                    <Price
                      className="font-medium"
                      amount={item.regularPrice}
                      currencyCode={item.currencyCode}
                    />
                    <Price
                      className="text-member"
                      amount={item.memberPrice}
                      currencyCode={item.currencyCode}
                    />
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>
          ) : null}

          {term ? (
            <>
              {results.length > 0 ? <CommandSeparator /> : null}
              <CommandGroup>
                <CommandItem
                  value="search:all"
                  onSelect={() => go(`/search?q=${encodeURIComponent(term)}`)}
                >
                  <ArrowRight />
                  Search all products for “{term}”
                </CommandItem>
              </CommandGroup>
            </>
          ) : null}
        </CommandList>
        <div className="hidden items-center gap-4 border-t px-3 py-2 text-xs text-muted-foreground sm:flex">
          <span className="flex items-center gap-1.5">
            <Kbd>↑</Kbd>
            <Kbd>↓</Kbd> to move
          </span>
          <span className="flex items-center gap-1.5">
            <Kbd>↵</Kbd> to open
          </span>
          <span className="flex items-center gap-1.5">
            <Kbd>Esc</Kbd> to close
          </span>
        </div>
      </Command>
    </CommandDialog>
  );
}
