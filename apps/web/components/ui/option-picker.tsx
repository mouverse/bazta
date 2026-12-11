"use client";

import { cn } from "@/lib/utils";
import { ChevronDown } from "lucide-react";
import { DropdownMenu as Menu } from "radix-ui";
import { useState } from "react";

export type PickerOption = { value: string; label: string };

/**
 * Pick one of a short list, a button that
 * names the choice, opening a soft panel of radio rows (150ms fade + slight
 * zoom, from the button). Typing a letter jumps to the matching row.
 *
 * - `variant="pill"`: "Sort · Relevance" next to results.
 * - `variant="field"`: a full-width form field; pass `name` and the value is
 *   sent with the form through a hidden input.
 */
export function OptionPicker({
  options,
  value,
  onValueChange,
  label,
  name,
  id,
  variant = "pill",
  invalid,
  align = "end",
  className,
  "aria-label": ariaLabel,
}: {
  options: PickerOption[];
  value: string;
  onValueChange: (value: string) => void;
  /** Pill only: shown before the choice, as in "Sort · Relevance". */
  label?: string;
  name?: string;
  id?: string;
  variant?: "pill" | "field";
  invalid?: boolean;
  align?: "start" | "center" | "end";
  className?: string;
  "aria-label"?: string;
}) {
  const [open, setOpen] = useState(false);
  const current = options.find((option) => option.value === value);

  return (
    <>
      {name ? <input type="hidden" name={name} value={value} /> : null}
      <Menu.Root open={open} onOpenChange={setOpen} modal={false}>
        <Menu.Trigger
          id={id}
          aria-label={ariaLabel}
          aria-invalid={invalid || undefined}
          className={cn(
            "group flex items-center gap-2 text-sm outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive",
            variant === "pill"
              ? "h-10 shrink-0 rounded-full border bg-background pr-3 pl-4 hover:bg-muted data-[state=open]:bg-muted"
              : "h-11 w-full rounded-lg border border-input bg-transparent px-3 text-left hover:bg-muted/50 data-[state=open]:border-ring dark:bg-input/30",
            className,
          )}
        >
          <span className="min-w-0 grow truncate">
            {variant === "pill" && label ? (
              <span className="text-muted-foreground">{label} · </span>
            ) : null}
            {current?.label}
          </span>
          <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-data-[state=open]:rotate-180" />
        </Menu.Trigger>
        <Menu.Portal>
          <Menu.Content
            align={align}
            sideOffset={8}
            className={cn(
              "z-50 max-h-(--radix-dropdown-menu-content-available-height) min-w-(--radix-dropdown-menu-trigger-width) origin-(--radix-dropdown-menu-content-transform-origin) overflow-y-auto rounded-2xl bg-popover p-1.5 text-popover-foreground shadow-lg ring-1 ring-foreground/10 duration-150 ease-out",
              "data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-[0.98] data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-[0.98]",
              "motion-reduce:data-[state=closed]:zoom-out-100 motion-reduce:data-[state=open]:zoom-in-100",
              variant === "pill" && "w-56",
            )}
          >
            <Menu.RadioGroup value={value} onValueChange={onValueChange}>
              {options.map((option) => (
                <Menu.RadioItem
                  key={option.value}
                  value={option.value}
                  className="relative flex min-h-10 cursor-default items-center rounded-xl py-1.5 pr-3 pl-8 text-sm outline-none select-none transition-colors focus:bg-muted data-[state=checked]:font-medium"
                >
                  <span className="absolute left-3 flex size-2.5 items-center justify-center">
                    <Menu.ItemIndicator className="size-2 rounded-full bg-primary data-[state=checked]:animate-in data-[state=checked]:zoom-in-50" />
                  </span>
                  {option.label}
                </Menu.RadioItem>
              ))}
            </Menu.RadioGroup>
          </Menu.Content>
        </Menu.Portal>
      </Menu.Root>
    </>
  );
}
