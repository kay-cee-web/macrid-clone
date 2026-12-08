"use client";

import { useState } from "react";
import Link from "next/link";
import { BellOff, CheckCheck, Settings2 } from "lucide-react";
import { toast } from "sonner";
import { sectionHref } from "@/components/app/SettingsRail";
import { Button } from "@/components/ui/Button";
import { buttonStyles } from "@/components/ui/button-styles";
import { EmptyState } from "@/components/ui/EmptyState";
import { FilterChips } from "@/components/ui/FilterChips";
import { Pagination } from "@/components/ui/Pagination";
import { Skeleton } from "@/components/ui/Skeleton";
import { NOTIFICATION_FILTERS } from "@/data/notifications";
import { useAsync } from "@/hooks/useAsync";
import { useOpenNotification } from "@/hooks/useOpenNotification";
import { useUnreadNotifications } from "@/hooks/useUnreadNotifications";
import { extractApiError } from "@/lib/api/errors";
import { setUnread } from "@/lib/notifications/unread";
import { deleteNotification, fetchNotifications, markAllNotificationsRead } from "@/services/notifications";
import type { AppNotification } from "@/types/notification";
import { NotificationItem } from "./NotificationItem";

const PER_PAGE = 20;

/** Every notification, filtered and paged on the server, with × per row. */
export function NotificationsView() {
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [deleting, setDeleting] = useState("");
  const [marking, setMarking] = useState(false);
  const unread = useUnreadNotifications();

  const list = useAsync(
    () =>
      fetchNotifications({
        page,
        perPage: PER_PAGE,
        unread: filter === "unread",
        group: filter === "all" || filter === "unread" ? undefined : filter,
      }).then((result) => {
        setUnread(result.unread);
        return result;
      }),
    [filter, page],
    "Could not load your notifications",
  );
  const open = useOpenNotification(list.reload);
  const items = list.data?.items ?? [];

  async function remove(item: AppNotification) {
    setDeleting(item.id);
    try {
      setUnread(await deleteNotification(item.id));
      // The last row of a later page: step back rather than show an empty page.
      if (items.length === 1 && page > 1) setPage(page - 1);
      else list.reload();
    } catch (err) {
      toast.error(extractApiError(err, "Could not delete that notification"));
    } finally {
      setDeleting("");
    }
  }

  async function markAll() {
    setMarking(true);
    try {
      await markAllNotificationsRead();
      setUnread(0);
      list.reload();
    } catch (err) {
      toast.error(extractApiError(err, "Could not mark your notifications read"));
    } finally {
      setMarking(false);
    }
  }

  return (
    <div className="mx-auto grid w-full max-w-3xl content-start gap-6 px-4 pb-16 pt-8 sm:px-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-sans text-2xl font-normal tracking-normal text-ink">Notifications</h1>
        <div className="flex items-center gap-2">
          {Boolean(unread) && (
            <Button variant="secondary" size="sm" loading={marking} iconRight={<CheckCheck />} onClick={() => void markAll()}>
              Mark all read
            </Button>
          )}
          <Link href={sectionHref("notifications")} className={buttonStyles({ variant: "ghost", size: "sm", className: "gap-1.5" })}>
            Settings
            <Settings2 className="size-4" />
          </Link>
        </div>
      </header>

      <FilterChips
        label="Show"
        value={filter}
        items={NOTIFICATION_FILTERS}
        onChange={(next) => {
          setFilter(next);
          setPage(1);
        }}
      />

      {list.status === "loading" ? (
        <div className="grid gap-3">
          {[0, 1, 2, 3].map((n) => (
            <Skeleton key={n} className="h-16 rounded-[14px]" />
          ))}
        </div>
      ) : list.status === "error" ? (
        <EmptyState
          tone="bad"
          icon={<BellOff />}
          title="Couldn't load your notifications"
          description={list.error}
          action={<Button variant="secondary" size="sm" onClick={list.reload}>Try again</Button>}
        />
      ) : items.length ? (
        <ul className="divide-y divide-line overflow-hidden rounded-[14px] border border-line bg-surface">
          {items.map((item) => (
            <NotificationItem
              key={item.id}
              item={item}
              onOpen={(picked) => void open(picked)}
              onDelete={(picked) => void remove(picked)}
              deleting={deleting === item.id}
            />
          ))}
        </ul>
      ) : (
        <EmptyState icon={<BellOff />} title={filter === "unread" ? "You're all caught up" : "Nothing here yet"} />
      )}

      <Pagination page={page} pageCount={list.data?.lastPage ?? 1} onPage={setPage} label="Notification pages" className="justify-self-center" />
    </div>
  );
}
