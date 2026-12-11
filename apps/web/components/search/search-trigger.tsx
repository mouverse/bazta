"use client";

import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { cn } from "@/lib/utils";
import { useUi } from "@/lib/stores/ui";
import { Search } from "lucide-react";
import { useSearchParams } from "next/navigation";

const openSearch = () => useUi.getState().setSearchOpen(true);

export function SearchTrigger({
  placeholder = "Search products…",
  className,
}: {
  placeholder?: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={openSearch}
      className={cn(
        "flex h-10 w-full items-center gap-2.5 rounded-full border bg-muted/40 px-4 text-left text-sm text-muted-foreground transition-colors hover:bg-muted",
        className,
      )}
    >
      <Search className="size-4 shrink-0" />
      <span className="grow truncate">{placeholder}</span>
      <Kbd className="hidden sm:inline-flex">/</Kbd>
    </button>
  );
}

/**
 * The header search field. On a results page it shows the active query, so
 * the one search box always says what you searched for.
 */
export function HeaderSearch({
  placeholder,
  className,
}: {
  placeholder: string;
  className?: string;
}) {
  const query = useSearchParams().get("q");
  return (
    <SearchTrigger
      placeholder={query || placeholder}
      className={cn(className, query && "text-foreground")}
    />
  );
}

export function SearchIconButton({ className }: { className?: string }) {
  return (
    <Button
      variant="ghost"
      size="icon-lg"
      className={cn("rounded-full", className)}
      aria-label="Search"
      onClick={openSearch}
    >
      <Search />
    </Button>
  );
}
