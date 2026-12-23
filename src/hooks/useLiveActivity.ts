"use client";

import { useState } from "react";
import { useAsync } from "@/hooks/useAsync";
import { usePolling } from "@/hooks/usePolling";
import { setUnread } from "@/lib/notifications/unread";
import { fetchNotifications } from "@/services/notifications";

/** The newest few: the panel is a glance, the bell holds the full list. */
const SHOWN = 8;
/** "Live" without hammering the API: the bell's own count polls every 60 s. */
const POLL_MS = 30_000;

/**
 * Home's "Live activity": the account's newest notifications (payments, new
 * customers, agent reports, automation runs…), re-read every 30 s while the
 * tab is visible and the feed isn't paused. Each read also hands its `unread`
 * to the bell, so the badge and the feed never disagree.
 */
export function useLiveActivity() {
  const [paused, setPaused] = useState(false);
  const feed = useAsync(
    async () => {
      const page = await fetchNotifications({ perPage: SHOWN });
      setUnread(page.unread);
      return page.items;
    },
    [],
    "Could not load what your agents did",
  );

  usePolling(feed.reload, POLL_MS, !paused && feed.status === "ready");

  const togglePaused = () => {
    // Resuming reads at once, so the feed doesn't sit stale until the next tick.
    if (paused) feed.reload();
    setPaused(!paused);
  };

  return { ...feed, paused, togglePaused };
}
