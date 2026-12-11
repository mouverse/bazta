"use client";

import { usePathname } from "next/navigation";
import { Suspense, useEffect, useLayoutEffect, useRef } from "react";

// Back/Forward set this just before Next renders the page they return to, so
// the browser's own scroll restoration is left alone for them.
let traversedAt = 0;

/**
 * Starts every new page at the top. Next only scrolls when the new page's top
 * edge is off-screen, so a link low on a page (the footer, a product rail)
 * could land you mid-page. This runs in the same commit as the new page,
 * inside the page transition, so the fade ends on the top of the new page.
 * Query-only changes (sort, ?page=) keep the same pathname and are left to
 * their own handling.
 */
function ScrollResetOnNavigate() {
  const pathname = usePathname();
  const firstRender = useRef(true);

  useEffect(() => {
    const onPopState = () => {
      traversedAt = Date.now();
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useLayoutEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (Date.now() - traversedAt < 1000) return;
    // A link to #section scrolls to that section instead.
    if (window.location.hash) return;
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);

  return null;
}

/** The pathname is request data, so it is read inside Suspense. */
export function ScrollReset() {
  return (
    <Suspense fallback={null}>
      <ScrollResetOnNavigate />
    </Suspense>
  );
}
