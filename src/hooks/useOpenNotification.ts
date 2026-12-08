"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { setUnread } from "@/lib/notifications/unread";
import { markNotificationRead } from "@/services/notifications";
import type { AppNotification } from "@/types/notification";

/**
 * Opening a notification marks it read, then goes to its `link` in this app
 * (handoff 2026-12-07). A failed mark still goes: the person asked to see the
 * thing, and the dot is the smaller loss. `afterRead` lets a list redraw when
 * there's no link to leave for.
 */
export function useOpenNotification(afterRead?: () => void) {
  const router = useRouter();
  return useCallback(
    async (item: AppNotification) => {
      if (!item.read) {
        try {
          setUnread(await markNotificationRead(item.id));
          afterRead?.();
        } catch (err) {
          console.error("Could not mark notification read", err);
        }
      }
      if (item.link) router.push(item.link);
    },
    [router, afterRead],
  );
}
