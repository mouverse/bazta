import { cn } from "@/lib/utils";
import { pageWindow, type Page } from "lib/pagination";
import { createUrl } from "lib/url";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { PageLink } from "./page-link";

const item =
  "inline-flex h-10 min-w-10 items-center justify-center rounded-full px-3 text-sm tabular-nums transition-colors";

/**
 * Numbered page links under a product grid. Plain links, so every page has
 * its own URL (shareable, crawlable) and keeps the current sort and search.
 */
export function Pagination({
  page,
  pathname,
  searchParams,
}: {
  page: Page<unknown>;
  pathname: string;
  searchParams: Record<string, string | string[] | undefined>;
}) {
  if (page.pageCount <= 1) return null;

  const hrefFor = (n: number) => {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(searchParams)) {
      if (key === "page" || value === undefined) continue;
      for (const v of Array.isArray(value) ? value : [value]) {
        params.append(key, v);
      }
    }
    if (n > 1) params.set("page", String(n));
    return createUrl(pathname, params);
  };

  const prev = page.page > 1 ? page.page - 1 : null;
  const next = page.page < page.pageCount ? page.page + 1 : null;

  return (
    <nav
      aria-label="Pages"
      className="flex flex-col items-center gap-4 border-t pt-8"
    >
      <p className="text-sm text-muted-foreground tabular-nums">
        Showing {page.from}–{page.to} of {page.total} products
      </p>
      <ul className="flex flex-wrap items-center justify-center gap-1">
        <li>
          <PageArrow href={prev ? hrefFor(prev) : null} direction="prev" />
        </li>
        {pageWindow(page.page, page.pageCount).map((n, i) =>
          n === null ? (
            <li
              key={`gap-${i}`}
              aria-hidden="true"
              className="px-1 text-muted-foreground"
            >
              …
            </li>
          ) : (
            <li key={n}>
              <PageLink
                href={hrefFor(n)}
                aria-label={`Page ${n}`}
                aria-current={n === page.page ? "page" : undefined}
                className={cn(
                  item,
                  "hover:bg-muted aria-[current=page]:bg-primary aria-[current=page]:font-medium aria-[current=page]:text-primary-foreground",
                )}
              >
                {n}
              </PageLink>
            </li>
          ),
        )}
        <li>
          <PageArrow href={next ? hrefFor(next) : null} direction="next" />
        </li>
      </ul>
    </nav>
  );
}

function PageArrow({
  href,
  direction,
}: {
  href: string | null;
  direction: "prev" | "next";
}) {
  const label = direction === "prev" ? "Previous page" : "Next page";
  const Icon = direction === "prev" ? ChevronLeft : ChevronRight;
  const className = cn(
    item,
    "gap-1 border",
    direction === "next" && "flex-row-reverse",
  );

  // The end you are already on stays in place, greyed, so the row never shifts.
  if (!href) {
    return (
      <span
        aria-disabled="true"
        className={cn(className, "text-muted-foreground opacity-50")}
      >
        <Icon className="size-4" />
        <span className="hidden sm:inline">
          {direction === "prev" ? "Previous" : "Next"}
        </span>
      </span>
    );
  }

  return (
    <PageLink
      href={href}
      aria-label={label}
      rel={direction}
      className={cn(className, "hover:bg-muted")}
    >
      <Icon className="size-4" />
      <span className="hidden sm:inline">
        {direction === "prev" ? "Previous" : "Next"}
      </span>
    </PageLink>
  );
}
