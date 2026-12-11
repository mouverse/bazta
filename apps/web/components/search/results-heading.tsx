import { X } from "lucide-react";
import Link from "next/link";
import { SortSelect } from "./search-toolbar";

export function ResultsHeading({
  title,
  description,
  count,
  query,
}: {
  title: string;
  description?: string;
  count: number;
  /** The active text search, shown as a chip that clears it. */
  query?: string;
}) {
  return (
    <div className="flex flex-col gap-4 border-b pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
          {title}
        </h1>
        {description ? (
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        ) : null}
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted-foreground">
          <span className="tabular-nums">
            {count} {count === 1 ? "product" : "products"}
          </span>
          {query ? (
            <Link
              href="/search"
              className="flex h-7 items-center gap-1 rounded-full bg-muted pr-2 pl-3 text-foreground transition-colors hover:bg-muted/70"
              aria-label={`Clear search for ${query}`}
            >
              “{query}”
              <X className="size-3.5" />
            </Link>
          ) : null}
        </div>
      </div>
      <div className="shrink-0">
        <SortSelect />
      </div>
    </div>
  );
}
