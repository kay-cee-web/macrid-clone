"use client";

import { useEffect, useRef } from "react";

/**
 * Calls `tick` every `ms` while `enabled` and the tab is visible (the
 * handoff's rule: lists and details every 30 seconds, a live run every 3).
 * The latest `tick` is always the one called, so callers needn't memoise it.
 */
export function usePolling(tick: () => void, ms: number, enabled = true) {
  const latest = useRef(tick);

  useEffect(() => {
    latest.current = tick;
  });

  useEffect(() => {
    if (!enabled) return;
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") latest.current();
    }, ms);
    return () => clearInterval(timer);
  }, [ms, enabled]);
}
