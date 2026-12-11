import { CartButton, CartButtonFallback } from "components/cart/cart-button";
import { Logo } from "components/layout/logo";
import { NavLink } from "components/layout/nav-link";
import { ThemeToggle } from "components/layout/theme-toggle";
import { SearchCommand } from "components/search/search-command";
import {
  HeaderSearch,
  SearchIconButton,
  SearchTrigger,
} from "components/search/search-trigger";
import { getCategorySummaries, getSearchIndex } from "lib/bazta";
import { BadgePercent } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { MobileMenu } from "./mobile-menu";

const navLink =
  "flex h-9 shrink-0 items-center rounded-full px-3.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground";

export async function Navbar() {
  const [categories, searchIndex] = await Promise.all([
    getCategorySummaries(),
    getSearchIndex(),
  ]);
  const searchPlaceholder = `Search ${searchIndex.length} products…`;
  const searchClass = "mx-auto hidden max-w-xl md:flex";

  return (
    <>
      <header
        // Named so page transitions leave it in place (globals.css).
        style={{ viewTransitionName: "site-header" }}
        className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-xl"
      >
        <div className="mx-auto flex h-16 max-w-screen-2xl items-center gap-2 px-4 lg:gap-6 lg:px-6">
          <MobileMenu categories={categories} />
          <Logo />
          <Suspense
            fallback={
              <SearchTrigger
                placeholder={searchPlaceholder}
                className={searchClass}
              />
            }
          >
            <HeaderSearch
              placeholder={searchPlaceholder}
              className={searchClass}
            />
          </Suspense>
          <div className="ml-auto flex items-center gap-1 md:ml-0">
            <SearchIconButton className="md:hidden" />
            <ThemeToggle />
            <Suspense fallback={<CartButtonFallback />}>
              <CartButton />
            </Suspense>
          </div>
        </div>
        <nav
          aria-label="Categories"
          className="mx-auto hidden h-12 max-w-screen-2xl items-center gap-1 overflow-x-auto px-6 text-sm whitespace-nowrap [scrollbar-width:none] lg:flex"
        >
          <NavLink href="/search" prefetch={true} className={navLink}>
            All products
          </NavLink>
          {categories.map((category) => (
            <NavLink
              key={category.handle}
              href={`/search/${category.handle}`}
              prefetch={true}
              className={navLink}
            >
              {category.title}
            </NavLink>
          ))}
          <Link
            href="/cart"
            className="ml-auto flex shrink-0 items-center gap-1.5 pl-4 font-medium text-member"
          >
            <BadgePercent className="size-4" />
            Member prices on everything
          </Link>
        </nav>
      </header>
      <SearchCommand items={searchIndex} categories={categories} />
    </>
  );
}
