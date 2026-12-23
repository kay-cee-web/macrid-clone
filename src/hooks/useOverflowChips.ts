"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

type Overflow = {
  /** The row whose width decides how many chips fit. */
  outerRef: RefObject<HTMLDivElement | null>;
  /** An off-screen copy of every chip plus a sample "More" trigger (its last child). */
  measureRef: RefObject<HTMLDivElement | null>;
  /** How many leading chips fit; the rest belong in the "More" menu. */
  visibleCount: number;
};

/**
 * Measures how many chips fit the row's width and keeps the rest for a "More"
 * menu, so the row adapts to the device width instead of scrolling sideways.
 * Widths are read from `measureRef` (an off-screen copy of every chip), so they
 * stay real even once the overflow chips leave the visible row. Recomputes on
 * resize and whenever `count` changes.
 *
 * State is only ever set from the ResizeObserver callback, never synchronously
 * in the effect body (this project's lint forbids setState in an effect).
 */
export function useOverflowChips(count: number, gap = 8): Overflow {
  const outerRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const [visibleCount, setVisibleCount] = useState(count);

  useEffect(() => {
    const outer = outerRef.current;
    const measure = measureRef.current;
    if (!outer || !measure) return;

    const recompute = () => {
      const available = outer.clientWidth;
      const nodes = Array.from(measure.children) as HTMLElement[];
      if (nodes.length === 0) return;

      const moreWidth = nodes[nodes.length - 1].offsetWidth; // the sample "More" trigger
      const chips = nodes.slice(0, -1);

      // Everything fits: no "More" needed.
      const full = chips.reduce((sum, el, i) => sum + el.offsetWidth + (i ? gap : 0), 0);
      if (full <= available) {
        setVisibleCount(chips.length);
        return;
      }

      // Reserve room for the "More" trigger, then fit as many chips as we can.
      let used = moreWidth;
      let fit = 0;
      for (const el of chips) {
        used += el.offsetWidth + gap;
        if (used > available) break;
        fit += 1;
      }
      setVisibleCount(fit);
    };

    // observe() fires once on mount, which gives us the first measurement.
    const observer = new ResizeObserver(recompute);
    observer.observe(outer);
    return () => observer.disconnect();
  }, [count, gap]);

  return { outerRef, measureRef, visibleCount };
}
