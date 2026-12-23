"use client";

import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";

type TriggerProps = { onClick: () => void; "aria-expanded": boolean; "aria-controls": string };

type FloatingPanelProps = {
  /** Renders the trigger; spread `props` onto a button. */
  trigger: (props: TriggerProps) => ReactNode;
  /** The panel's accessible name. */
  label: string;
  /** Gets `close`, for items that navigate. */
  children: (close: () => void) => ReactNode;
  /** Widest it gets, in px; it narrows to fit a phone. */
  width?: number;
  className?: string;
};

type Box = { top: number; left: number; width: number; maxHeight: number };

const GAP = 8;
/** Tallest it gets, as a share of the window; the content scrolls inside. */
const MAX_SHARE = 0.7;

/**
 * A click-to-open panel drawn on the page itself, under its trigger. Unlike
 * `Popover`, nothing around the trigger can clip it — the sidebar scrolls, so
 * anything absolutely placed inside it gets cut off at its edge. At most 70% of
 * the window high, so long content scrolls inside. Closes on a press outside,
 * Escape, or a resize (its position would be stale).
 */
export function FloatingPanel({ trigger, label, children, width = 352, className }: FloatingPanelProps) {
  const [box, setBox] = useState<Box | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const id = useId();
  const close = useCallback(() => setBox(null), []);

  const toggle = () => {
    if (box) return close();
    const rect = rootRef.current?.getBoundingClientRect();
    if (!rect) return;
    const fit = Math.min(width, window.innerWidth - GAP * 2);
    const top = rect.bottom + GAP;
    setBox({
      top,
      left: Math.min(Math.max(rect.left, GAP), window.innerWidth - fit - GAP),
      width: fit,
      maxHeight: Math.min(window.innerHeight * MAX_SHARE, window.innerHeight - top - GAP * 2),
    });
  };

  useEffect(() => {
    if (!box) return;
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!rootRef.current?.contains(target) && !panelRef.current?.contains(target)) close();
    };
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && close();
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", close);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", close);
    };
  }, [box, close]);

  return (
    <div ref={rootRef} className={cn("inline-flex", className)}>
      {trigger({ onClick: toggle, "aria-expanded": Boolean(box), "aria-controls": id })}
      {box &&
        createPortal(
          <div
            ref={panelRef}
            id={id}
            role="dialog"
            aria-label={label}
            style={box}
            className="fixed z-50 flex animate-fade-in flex-col overflow-hidden rounded-[14px] border border-line bg-surface text-ink shadow-float"
          >
            {children(close)}
          </div>,
          document.body,
        )}
    </div>
  );
}
