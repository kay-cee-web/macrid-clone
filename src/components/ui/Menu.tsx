"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { useDismiss } from "@/hooks/useDismiss";
import { cn } from "@/lib/cn";

export type MenuItem = {
  label: string;
  icon?: ReactNode;
  /** Navigates instead of acting; `onSelect` still runs, for closing a drawer. */
  href?: string;
  onSelect?: () => void;
  tone?: "default" | "danger";
  disabled?: boolean;
  /** Marks the current choice in a pick-one menu (e.g. sort). */
  checked?: boolean;
};

type MenuProps = {
  /** Renders the trigger; spread `props` onto a button. */
  trigger: (props: { onClick: () => void; "aria-expanded": boolean; "aria-haspopup": "menu" }) => ReactNode;
  items: MenuItem[];
  align?: "start" | "end";
  side?: "bottom" | "top";
  /** Caps the list's height so a long pick-one list scrolls, opening on the current choice. */
  scroll?: boolean;
  className?: string;
  /** Extra classes for the dropdown itself, e.g. `min-w-full` to match a wide trigger. */
  listClassName?: string;
};

export function Menu({ trigger, items, align = "end", side = "bottom", scroll = false, className, listClassName }: MenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(open, rootRef, close);

  // A scrolling list opens on the checked item, so a choice far down is in view.
  useEffect(() => {
    if (open && scroll) listRef.current?.querySelector('[aria-checked="true"]')?.scrollIntoView({ block: "nearest" });
  }, [open, scroll]);

  return (
    <div ref={rootRef} className={cn("relative inline-flex", className)}>
      {trigger({ onClick: () => setOpen((v) => !v), "aria-expanded": open, "aria-haspopup": "menu" })}
      {open && (
        <div
          ref={listRef}
          role="menu"
          className={cn(
            "absolute z-50 min-w-44 animate-fade-in rounded-[12px] border border-line bg-surface p-1 shadow-float",
            side === "bottom" ? "top-full mt-1.5" : "bottom-full mb-1.5",
            align === "end" ? "right-0" : "left-0",
            scroll && "max-h-80 overflow-y-auto overscroll-contain",
            listClassName,
          )}
        >
          {items.map((item) => {
            const shared = {
              role: item.checked === undefined ? "menuitem" : "menuitemradio",
              "aria-checked": item.checked,
              onClick: () => {
                setOpen(false);
                item.onSelect?.();
              },
              className: cn(
                "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm",
                "transition-colors disabled:opacity-50 [&_svg]:size-4",
                item.tone === "danger" ? "text-bad hover:bg-bad-soft" : "text-ink hover:bg-raised",
              ),
              children: (
                <>
                  {item.icon}
                  <span className="flex-1">{item.label}</span>
                  {item.checked && <Check className="text-accent" />}
                </>
              ),
            };

            return item.href ? (
              <Link key={item.label} href={item.href} {...shared} />
            ) : (
              <button key={item.label} type="button" disabled={item.disabled} {...shared} />
            );
          })}
        </div>
      )}
    </div>
  );
}
