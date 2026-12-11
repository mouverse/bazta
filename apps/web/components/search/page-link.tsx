"use client";

import Link from "next/link";
import type { ComponentProps } from "react";

/**
 * A pagination link that glides to the top of the page instead of jumping.
 * Next's own scroll is turned off for it, and the glide starts on click, so
 * the next page loads while the window is still moving.
 */
export function PageLink(props: ComponentProps<typeof Link>) {
  return (
    <Link
      {...props}
      scroll={false}
      onClick={(event) => {
        props.onClick?.(event);
        // Modified clicks open a new tab; leave this page where it is.
        if (
          event.defaultPrevented ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.button !== 0
        ) {
          return;
        }
        const reduce = window.matchMedia(
          "(prefers-reduced-motion: reduce)",
        ).matches;
        window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
      }}
    />
  );
}
