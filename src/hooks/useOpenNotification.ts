"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { notificationTarget } from "@/lib/notifications/links";
import type { AppNotification } from "@/types/notification";

type MarkRead = (item: AppNotification, quiet?: boolean) => Promise<void>;

/**
 * Opening a notification (handoff 2026-12-23): an unread one is marked read
 * without waiting for the answer, then its `link` is followed — an app path
 * closes the panel and navigates here, a full https link opens in a new tab.
 * No link (or one that isn't safe to follow, see `notificationTarget`) only
 * marks it read.
 */
export function useOpenNotification(markRead: MarkRead, onClose: () => void) {
  const router = useRouter();
  return useCallback(
    (item: AppNotification) => {
      if (!item.read) void markRead(item, true);
      const target = notificationTarget(item.link);
      if (!target) return;
      if (target.kind === "web") {
        window.open(target.url, "_blank", "noopener,noreferrer");
        return;
      }
      onClose();
      router.push(target.path);
    },
    [markRead, onClose, router],
  );
}
