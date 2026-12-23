"use client";

import { useState } from "react";
import { useAsync } from "@/hooks/useAsync";
import { usePolling } from "@/hooks/usePolling";
import { fetchBriefing } from "@/services/briefing";

/** Handoff v2's Briefing rhythm: every five minutes while the tab is visible. */
const REFRESH_MS = 5 * 60_000;

/**
 * The briefing as Home reads it: its counts feed "Your team today" and its
 * waiting items feed "Waiting for you", so both share one read. `regather`
 * skips the server's five-minute cache (`?refresh=1`), for after an action
 * ran; the poll uses the cache, the way the Briefing page does.
 */
export function useHomeBriefing() {
  /** Whether the next read skips the cache. Set with the reload, so the loader it runs sees it. */
  const [fresh, setFresh] = useState(false);
  const briefing = useAsync(() => fetchBriefing({ refresh: fresh }), [], "Could not load your briefing");

  const regather = () => {
    setFresh(true);
    briefing.reload();
  };

  usePolling(
    () => {
      setFresh(false);
      briefing.reload();
    },
    REFRESH_MS,
    briefing.status === "ready",
  );

  return { ...briefing, regather };
}

export type HomeBriefing = ReturnType<typeof useHomeBriefing>;
