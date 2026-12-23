"use client";

import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";
import { buttonStyles } from "./button-styles";
import { Menu } from "./Menu";

export type DropdownOption<T extends string> = { value: T; label: string };

type DropdownSelectProps<T extends string> = {
  /** What is being picked, e.g. "Category"; read out with the current choice. */
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: DropdownOption<T>[];
  className?: string;
};

/** Lists longer than this scroll inside the menu instead of running down the page. */
const SCROLL_AFTER = 8;

/**
 * A pick-one dropdown on the shared `Menu`: a secondary button showing the
 * current choice, and a checked list under it that scrolls when it's long.
 * Used for the sort and category filters, so they read as one set.
 */
export function DropdownSelect<T extends string>({ label, value, onChange, options, className }: DropdownSelectProps<T>) {
  const current = options.find((option) => option.value === value)?.label ?? label;

  return (
    <Menu
      align="start"
      scroll={options.length > SCROLL_AFTER}
      // Never narrower than the button it drops from.
      listClassName="min-w-full"
      items={options.map((option) => ({
        label: option.label,
        checked: option.value === value,
        onSelect: () => onChange(option.value),
      }))}
      trigger={(triggerProps) => (
        <button
          type="button"
          {...triggerProps}
          aria-label={`${label}: ${current}`}
          className={buttonStyles({
            variant: "secondary",
            className: cn("h-10 w-44 justify-between rounded-lg px-4 font-normal", className),
          })}
        >
          <span className="truncate">{current}</span>
          <ChevronDown aria-hidden className="size-4 shrink-0 text-muted" />
        </button>
      )}
    />
  );
}
