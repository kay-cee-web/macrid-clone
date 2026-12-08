"use client";

import { useState } from "react";
import Link from "next/link";
import { BellOff } from "lucide-react";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/Skeleton";
import { useAsync } from "@/hooks/useAsync";
import { useOpenNotification } from "@/hooks/useOpenNotification";
import { useUnreadNotifications } from "@/hooks/useUnreadNotifications";
import { extractApiError } from "@/lib/api/errors";
import { setUnread } from "@/lib/notifications/unread";
import { fetchNotifications, markAllNotificationsRead } from "@/services/notifications";
import { NotificationItem } from "./NotificationItem";

/** The bell's dropdown: the latest 10, read fresh each time it opens. */
export function NotificationPanel({ onClose }: { onClose: () => void }) {
  const unread = useUnreadNotifications();
  const [marking, setMarking] = useState(false);
  const latest = useAsync(
    () =>
      fetchNotifications({ perPage: 10 }).then((page) => {
        setUnread(page.unread);
        return page.items;
      }),
    [],
    "Could not load your notifications",
  );
  const open = useOpenNotification(latest.reload);

  async function markAll() {
    setMarking(true);
    try {
      await markAllNotificationsRead();
      setUnread(0);
      latest.reload();
    } catch (err) {
      toast.error(extractApiError(err, "Could not mark your notifications read"));
    } finally {
      setMarking(false);
    }
  }

  return (
    <>
      <header className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
        <h2 className="text-sm font-semibold">Notifications</h2>
        {Boolean(unread) && (
          <button
            type="button"
            disabled={marking}
            onClick={() => void markAll()}
            className="text-xs font-medium text-accent hover:underline disabled:opacity-50"
          >
            Mark all read
          </button>
        )}
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {latest.status === "loading" ? (
          <div className="grid gap-3 p-4">
            {[0, 1, 2].map((n) => (
              <Skeleton key={n} className="h-10" />
            ))}
          </div>
        ) : latest.status === "error" ? (
          <p role="alert" className="p-4 text-sm text-bad">
            {latest.error}
          </p>
        ) : latest.data?.length ? (
          <ul className="divide-y divide-line">
            {latest.data.map((item) => (
              <NotificationItem
                key={item.id}
                item={item}
                onOpen={(picked) => {
                  if (picked.link) onClose();
                  void open(picked);
                }}
              />
            ))}
          </ul>
        ) : (
          <p className="grid justify-items-center gap-2 px-4 py-10 text-center text-sm text-muted">
            <BellOff aria-hidden className="size-5 text-faint" />
            Nothing yet.
          </p>
        )}
      </div>

      <Link
        href="/notifications"
        onClick={onClose}
        className="border-t border-line px-4 py-3 text-center text-sm text-muted transition-colors hover:bg-raised hover:text-ink"
      >
        View all
      </Link>
    </>
  );
}
