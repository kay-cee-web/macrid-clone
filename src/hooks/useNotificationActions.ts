"use client";

import { useCallback, useState } from "react";
import { toast } from "sonner";
import { extractApiError } from "@/lib/api/errors";
import { FADE_MS, hasStatus, wait } from "@/lib/notifications/feed";
import { refreshUnread, setUnread } from "@/lib/notifications/unread";
import { deleteNotification, markAllNotificationsRead, markNotificationRead } from "@/services/notifications";
import type { AppNotification } from "@/types/notification";
import type { NotificationFeed } from "./useNotificationFeed";

type FeedWrites = Pick<NotificationFeed, "patch" | "drop" | "readAll">;

/**
 * The bell's writes: read one, read all, delete one (handoff 2026-12-23). Each
 * answers with the new `unread`, which goes straight to the badge, and the
 * loaded rows are edited in place rather than read again. A row that's already
 * gone (404 "Notification not found.") leaves the list quietly and the badge is
 * asked again; any other failure says why.
 */
export function useNotificationActions({ patch, drop, readAll }: FeedWrites) {
  const [leaving, setLeaving] = useState<string[]>([]);
  const [marking, setMarking] = useState(false);

  const gone = useCallback(
    (id: string) => {
      drop(id);
      void refreshUnread(true);
    },
    [drop],
  );

  /** `quiet` when opening a row: the person asked to see the thing, so a failed mark is only logged. */
  const markRead = useCallback(
    async (item: AppNotification, quiet = false) => {
      try {
        setUnread(await markNotificationRead(item.id));
        patch(item.id, { read: true });
      } catch (err) {
        if (hasStatus(err, 404)) return gone(item.id);
        console.error("Could not mark notification read", err);
        if (!quiet) toast.error(extractApiError(err, "Could not mark that notification as read"));
      }
    },
    [patch, gone],
  );

  const markAll = useCallback(async () => {
    setMarking(true);
    try {
      setUnread(await markAllNotificationsRead());
      readAll();
    } catch (err) {
      console.error("Could not mark all notifications read", err);
      toast.error(extractApiError(err, "Could not mark your notifications as read"));
    } finally {
      setMarking(false);
    }
  }, [readAll]);

  /** No confirm (it's only the bell entry): the row starts fading at once and leaves once the server agrees. */
  const remove = useCallback(
    async (item: AppNotification) => {
      const started = Date.now();
      const settle = () => setLeaving((ids) => ids.filter((id) => id !== item.id));
      const leave = async () => {
        await wait(FADE_MS - (Date.now() - started));
        drop(item.id);
        settle();
      };
      setLeaving((ids) => [...ids, item.id]);
      try {
        setUnread(await deleteNotification(item.id));
        await leave();
      } catch (err) {
        if (hasStatus(err, 404)) {
          await leave();
          void refreshUnread(true);
          return;
        }
        settle();
        console.error("Could not delete notification", err);
        toast.error(extractApiError(err, "Could not delete that notification"));
      }
    },
    [drop],
  );

  return { markRead, markAll, remove, marking, leaving };
}

export type NotificationActions = ReturnType<typeof useNotificationActions>;
