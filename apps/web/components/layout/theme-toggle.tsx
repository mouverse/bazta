"use client";

import { Button } from "@/components/ui/button";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

/**
 * One click flips light and dark. Where the browser supports view
 * transitions the whole page cross-fades; elsewhere it switches at once.
 */
export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  const toggle = () => {
    const next = resolvedTheme === "dark" ? "light" : "dark";
    const apply = () => {
      // Set the class ourselves so the transition's "after" snapshot already
      // has the new theme; next-themes then stores the choice.
      const root = document.documentElement;
      root.classList.toggle("dark", next === "dark");
      root.style.colorScheme = next;
      setTheme(next);
    };

    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (!document.startViewTransition || reduce) {
      apply();
      return;
    }
    // Lets the header fade with the page here; on page changes it stays put.
    const root = document.documentElement;
    root.dataset.themeSwitching = "";
    document
      .startViewTransition(apply)
      .finished.finally(() => delete root.dataset.themeSwitching);
  };

  return (
    <Button
      variant="ghost"
      size="icon-lg"
      className="rounded-full"
      aria-label="Toggle dark mode"
      onClick={toggle}
    >
      <Sun className="scale-100 rotate-0 transition-transform duration-300 dark:scale-0 dark:-rotate-90" />
      <Moon className="absolute scale-0 rotate-90 transition-transform duration-300 dark:scale-100 dark:rotate-0" />
    </Button>
  );
}
