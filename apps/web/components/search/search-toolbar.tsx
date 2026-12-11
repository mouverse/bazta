"use client";

import type { CategorySummary } from "@bazta/types";
import { OptionPicker } from "@/components/ui/option-picker";
import { defaultSort, sorting } from "lib/constants";
import { createUrl } from "lib/url";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useOptimistic, useTransition } from "react";

const sortOptions = sorting.map((item) => ({
  value: item.slug ?? "relevance",
  label: item.slug ? item.title : defaultSort.title,
}));

const chip =
  "flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-sm transition-colors hover:bg-muted aria-[current=page]:border-primary aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground";

/**
 * Category switcher for phones and tablets. On desktop the header's category
 * bar does this job, so the chips hide there instead of repeating it.
 */
export function CategoryChips({
  categories,
}: {
  categories: CategorySummary[];
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const total = categories.reduce((sum, c) => sum + c.count, 0);

  // Changing category keeps the sort but drops the text query.
  const chipHref = (path: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("q");
    params.delete("page");
    return createUrl(path, params);
  };

  const items = [
    { title: "All", path: "/search", count: total },
    ...categories.map((c) => ({
      title: c.title,
      path: `/search/${c.handle}`,
      count: c.count,
    })),
  ];

  return (
    <nav
      aria-label="Categories"
      className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 lg:hidden"
    >
      {items.map((item) => (
        <Link
          key={item.path}
          href={chipHref(item.path)}
          aria-current={pathname === item.path ? "page" : undefined}
          className={chip}
        >
          {item.title}
          <span className="text-xs tabular-nums opacity-60">{item.count}</span>
        </Link>
      ))}
    </nav>
  );
}

export function SortSelect() {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  // The pill shows the new choice at once; the re-sorted grid follows.
  const [sort, setOptimisticSort] = useOptimistic(
    searchParams.get("sort") ?? "relevance",
  );
  const [, startTransition] = useTransition();

  const onSort = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("page");
    if (value === "relevance") params.delete("sort");
    else params.set("sort", value);
    startTransition(() => {
      setOptimisticSort(value);
      router.push(createUrl(pathname, params), { scroll: false });
    });
  };

  return (
    <OptionPicker
      options={sortOptions}
      value={sort}
      onValueChange={onSort}
      label="Sort"
      aria-label="Sort products"
    />
  );
}
