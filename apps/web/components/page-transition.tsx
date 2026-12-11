import { ViewTransition } from "react";

/**
 * Wraps a page so every navigation to or from it cross-fades: the old page
 * fades out quickly, the new one fades in and rises a few pixels. Next runs
 * <Link> and router.push navigations as transitions, which is what triggers
 * it; the header and footer stay put (see globals.css).
 *
 * It goes in each page.tsx, not the layout: layouts stay mounted across
 * navigations, so they never enter or exit. Changing only the query (sort,
 * ?page=) keeps the same page mounted and does not animate.
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="page-enter" exit="page-exit" default="none">
      {children}
    </ViewTransition>
  );
}
