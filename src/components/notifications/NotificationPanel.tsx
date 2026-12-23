"use client";

import Link from "next/link";
import { Settings } from "lucide-react";
import { NOTIFICATION_SETTINGS_HREF } from "@/data/notifications";
import { useNotificationActions } from "@/hooks/useNotificationActions";
import { useNotificationFeed } from "@/hooks/useNotificationFeed";
import { useOpenNotification } from "@/hooks/useOpenNotification";
import { useUnreadNotifications } from "@/hooks/useUnreadNotifications";
import { NotificationFilters } from "./NotificationFilters";
import { NotificationList } from "./NotificationList";

/**
 * The bell's dropdown (handoff 2026-12-23): "Notifications", Mark all as read
 * and a gear to Settings › Notifications, then All / Unread, the group chips
 * and the list, read fresh each time it opens. The list scrolls inside; its
 * minimum height leaves room for a row's (…) menu even when there's one row.
 */
export function NotificationPanel({ onClose }: { onClose: () => void }) {
  const feed = useNotificationFeed();
  const actions = useNotificationActions(feed);
  const open = useOpenNotification(actions.markRead, onClose);
  const unread = useUnreadNotifications() ?? 0;
  const anyUnread = unread > 0 || feed.items.some((item) => !item.read);

  return (
    <>
      <header className="flex shrink-0 items-center gap-3 px-4 pb-1 pt-3">
        <h2 className="flex-1 text-sm font-semibold">Notifications</h2>
        <button
          type="button"
          disabled={!anyUnread || actions.marking}
          onClick={() => void actions.markAll()}
          className="text-xs font-medium text-accent hover:underline disabled:pointer-events-none disabled:opacity-50"
        >
          Mark all as read
        </button>
        <Link
          href={NOTIFICATION_SETTINGS_HREF}
          onClick={onClose}
          aria-label="Notification settings"
          title="Notification settings"
          className="inline-grid size-7 shrink-0 place-items-center rounded-lg text-muted transition-colors hover:bg-raised hover:text-ink [&_svg]:size-4"
        >
          <Settings aria-hidden />
        </Link>
      </header>

      <NotificationFilters filters={feed.filters} onTab={feed.setTab} onGroup={feed.setGroup} />

      {/* `data-notification-scroll` is what a row's menu measures against (`menuSide`). */}
      <div data-notification-scroll="" className="min-h-[min(12rem,40vh)] flex-1 overflow-y-auto overscroll-contain">
        <NotificationList feed={feed} actions={actions} onOpen={open} />
      </div>
    </>
  );
}
