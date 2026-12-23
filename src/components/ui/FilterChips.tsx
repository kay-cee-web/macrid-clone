"use client";

import { ChevronDown } from "lucide-react";
import { Menu } from "@/components/ui/Menu";
import { useOverflowChips } from "@/hooks/useOverflowChips";
import { cn } from "@/lib/cn";

type Item<T extends string> = { value: T; label: string };

type FilterChipsProps<T extends string> = {
  label: string;
  value: T;
  items: Item<T>[];
  onChange: (value: T) => void;
  /** "solid": filled rounded pills. "outline": bordered tags on the surface (toolbars). */
  variant?: "solid" | "outline";
  /** Fold chips that don't fit into a "More" menu instead of scrolling sideways. */
  overflow?: boolean;
  className?: string;
};

const STYLES = {
  solid: {
    base: "rounded-full px-4 py-2",
    active: "bg-ink font-medium text-ground",
    idle: "bg-raised/80 text-muted hover:bg-raised hover:text-ink",
  },
  outline: {
    base: "h-10 rounded-lg border bg-surface px-4",
    active: "border-ink/60 text-ink",
    idle: "border-line text-muted hover:border-faint hover:text-ink",
  },
};

/** Pick-one chips (a tablist). Scrolls sideways by default; set `overflow` to fold extras into a "More" menu. */
export function FilterChips<T extends string>({
  label, value, items, onChange, variant = "solid", overflow = false, className,
}: FilterChipsProps<T>) {
  const style = STYLES[variant];
  const chipClass = (active: boolean) =>
    cn("whitespace-nowrap text-sm transition-colors", style.base, active ? style.active : style.idle);

  if (overflow) {
    return <OverflowChips label={label} value={value} items={items} onChange={onChange} chipClass={chipClass} className={className} />;
  }

  return (
    <div className={cn("scrollbar-none -mx-1 overflow-x-auto px-1 py-1", className)}>
      <div role="tablist" aria-label={label} className="flex min-w-max gap-2">
        {items.map((item) => {
          const active = item.value === value;
          return (
            <button
              key={item.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChange(item.value)}
              className={chipClass(active)}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

type OverflowChipsProps<T extends string> = Pick<FilterChipsProps<T>, "label" | "value" | "items" | "onChange" | "className"> & {
  chipClass: (active: boolean) => string;
};

/** Shows as many chips as fit the device width; the rest fold into a "More" menu. */
function OverflowChips<T extends string>({ label, value, items, onChange, chipClass, className }: OverflowChipsProps<T>) {
  const { outerRef, measureRef, visibleCount } = useOverflowChips(items.length);
  const visible = items.slice(0, visibleCount);
  const hidden = items.slice(visibleCount);
  const activeIsHidden = hidden.some((item) => item.value === value);

  return (
    // `overflow-x-clip`, not `overflow-hidden`: it hides the wide measuring copy sideways
    // while leaving the y-axis visible, so the "More" menu can drop below the row.
    <div ref={outerRef} className={cn("relative w-full overflow-x-clip py-1", className)}>
      {/* Off-screen copy of every chip plus a sample "More", measured for the fit maths. */}
      <div ref={measureRef} aria-hidden className="pointer-events-none invisible absolute left-0 top-0 flex gap-2">
        {items.map((item) => (
          <span key={item.value} className={chipClass(false)}>
            {item.label}
          </span>
        ))}
        <span className={cn(chipClass(false), "inline-flex items-center gap-1")}>
          More
          <ChevronDown className="size-4" />
        </span>
      </div>

      <div role="tablist" aria-label={label} className="flex gap-2">
        {visible.map((item) => {
          const active = item.value === value;
          return (
            <button
              key={item.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChange(item.value)}
              className={chipClass(active)}
            >
              {item.label}
            </button>
          );
        })}

        {hidden.length > 0 && (
          <Menu
            align="end"
            items={hidden.map((item) => ({
              label: item.label,
              checked: item.value === value,
              onSelect: () => onChange(item.value),
            }))}
            trigger={(triggerProps) => (
              <button type="button" {...triggerProps} className={cn(chipClass(activeIsHidden), "inline-flex items-center gap-1")}>
                More
                <ChevronDown className="size-4 text-muted" />
              </button>
            )}
          />
        )}
      </div>
    </div>
  );
}
