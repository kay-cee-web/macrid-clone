"use client";

import { Bell, CheckCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import type { NotificationActions } from "@/hooks/useNotificationActions";
import type { NotificationFeed } from "@/hooks/useNotificationFeed";
import type { AppNotification } from "@/types/notification";
import { NotificationItem } from "./NotificationItem";

type NotificationListProps = {
  feed: NotificationFeed;
  actions: NotificationActions;
  onOpen: (item: AppNotification) => void;
};

/** The panel's scrolling part: loading, error, empty, the rows, then Load more while `page < last_page`. */
export function NotificationList({ feed, actions, onOpen }: NotificationListProps) {
  if (feed.status === "loading") {
    return (
      <div className="grid gap-4 p-4" aria-busy>
        {[0, 1, 2].map((n) => (
          <div key={n} className="flex gap-3">
            <Skeleton className="size-8 shrink-0 rounded-lg" />
            <div className="grid flex-1 gap-2">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (feed.status === "error") {
    return (
      <div role="alert" className="grid justify-items-center gap-3 px-4 py-10 text-center">
        <p className="text-sm text-bad">{feed.error}</p>
        <Button variant="secondary" size="sm" onClick={feed.retry}>
          Try again
        </Button>
      </div>
    );
  }

  const caughtUp = feed.filters.tab === "unread";

  return (
    <>
      {feed.items.length > 0 ? (
        <ul className="divide-y divide-line">
          {feed.items.map((item) => (
            <NotificationItem
              key={item.id}
              item={item}
              leaving={actions.leaving.includes(item.id)}
              onOpen={onOpen}
              onRead={(picked) => void actions.markRead(picked)}
              onDelete={(picked) => void actions.remove(picked)}
            />
          ))}
        </ul>
      ) : (
        !feed.canLoadMore && (
          <p className="grid justify-items-center gap-2 px-4 py-12 text-center text-sm text-muted">
            {caughtUp ? <CheckCheck aria-hidden className="size-5 text-faint" /> : <Bell aria-hidden className="size-5 text-faint" />}
            {caughtUp ? "You're all caught up." : "No notifications yet."}
          </p>
        )
      )}

      {feed.canLoadMore && (
        <div className="grid place-items-center border-t border-line p-2">
          <Button variant="ghost" size="sm" loading={feed.loadingMore} onClick={() => void feed.loadMore()}>
            Load more
          </Button>
        </div>
      )}
    </>
  );
}
