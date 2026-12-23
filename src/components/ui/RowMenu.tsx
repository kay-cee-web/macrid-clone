"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { Ellipsis } from "lucide-react";
import { IconButton } from "@/components/ui/IconButton";
import type { MenuItem } from "@/components/ui/Menu";
import { cn } from "@/lib/cn";

/** Where the open menu sits, in viewport pixels: below the trigger (`top`) or above it (`bottom`). */
type Place = { right: number; top?: number; bottom?: number };

const GAP = 6;
/** One item's height (py-2 + a text-sm line) plus the panel's padding — only to decide up or down. */
const ITEM_HEIGHT = 36;
const ITEM = "[role=menuitem]:not(:disabled)";

/**
 * A table row's (…) menu, looking like `ui/Menu`. `ui/Menu` drops down inside
 * its parent, and DataTable's `overflow-x-auto` wrapper clips vertically too, so
 * on a short table the menu would be cut off (or scroll inside the table). This
 * one is drawn in a portal at fixed coordinates beside its trigger, opening
 * upward when there's no room below. It closes on a press outside, Escape or
 * Tab (focus goes back to the trigger), and on scroll or resize, since fixed
 * coordinates would go stale. Arrow keys move between items. Items act
 * (`onSelect`); `href` and `checked` aren't drawn here.
 */
export function RowMenu({ label, items }: { label: string; items: MenuItem[] }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [place, setPlace] = useState<Place | null>(null);
  const close = useCallback(() => setPlace(null), []);
  const focusTrigger = () => rootRef.current?.querySelector("button")?.focus();

  function toggle() {
    if (place) return close();
    const box = rootRef.current?.getBoundingClientRect();
    if (!box) return;
    const below = window.innerHeight - box.bottom;
    const up = below < items.length * ITEM_HEIGHT + 8 + GAP && box.top > below;
    setPlace({ right: window.innerWidth - box.right, ...(up ? { bottom: window.innerHeight - box.top + GAP } : { top: box.bottom + GAP }) });
  }

  useEffect(() => {
    if (!place) return;
    menuRef.current?.querySelector<HTMLElement>(ITEM)?.focus({ preventScroll: true });
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!menuRef.current?.contains(target) && !rootRef.current?.contains(target)) close();
    };
    document.addEventListener("pointerdown", onPointer);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [place, close]);

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape" || event.key === "Tab") {
      if (event.key === "Escape") event.preventDefault();
      close();
      focusTrigger();
      return;
    }
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    const buttons = [...(menuRef.current?.querySelectorAll<HTMLElement>(ITEM) ?? [])];
    const at = buttons.indexOf(document.activeElement as HTMLElement);
    const step = event.key === "ArrowDown" ? 1 : -1;
    buttons[(at + step + buttons.length) % buttons.length]?.focus();
  }

  return (
    <div ref={rootRef} className="inline-flex">
      <IconButton label={label} aria-haspopup="menu" aria-expanded={place !== null} onClick={toggle}>
        <Ellipsis />
      </IconButton>
      {place &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            aria-label={label}
            onKeyDown={onKeyDown}
            style={{ position: "fixed", ...place }}
            className="z-50 min-w-44 animate-fade-in rounded-[12px] border border-line bg-surface p-1 shadow-float"
          >
            {items.map((item) => (
              <button
                key={item.label}
                type="button"
                role="menuitem"
                disabled={item.disabled}
                onClick={() => {
                  close();
                  item.onSelect?.();
                }}
                className={cn(
                  "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm transition-colors disabled:opacity-50 [&_svg]:size-4",
                  item.tone === "danger" ? "text-bad hover:bg-bad-soft focus-visible:bg-bad-soft" : "text-ink hover:bg-raised focus-visible:bg-raised",
                  "focus-visible:outline-none",
                )}
              >
                {item.icon}
                <span className="flex-1">{item.label}</span>
              </button>
            ))}
          </div>,
          document.body,
        )}
    </div>
  );
}
