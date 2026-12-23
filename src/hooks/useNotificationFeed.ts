"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { extractApiError } from "@/lib/api/errors";
import {
  ALL_FILTERS, appendNew, hasStatus, isFiltered, queryFor, type FeedFilters, type FeedTab,
} from "@/lib/notifications/feed";
import { setUnread } from "@/lib/notifications/unread";
import { fetchNotifications } from "@/services/notifications";
import type { AppNotification } from "@/types/notification";

/** What one read produced, tagged with the filters (and attempt) it was read for. */
type Feed = { key: string; items: AppNotification[]; page: number; lastPage: number; error: string | null };

export type FeedStatus = "loading" | "ready" | "error";

const keyOf = (filters: FeedFilters, attempt: number) => `${filters.tab}|${filters.group}|${attempt}`;

/** A 422 only comes from a filter the server refuses; it goes back to everything rather than showing an error. */
function refusedFilter(err: unknown, filters: FeedFilters) {
  if (!hasStatus(err, 422) || !isFiltered(filters)) return false;
  console.warn("⚠️ Notification filter refused, showing everything", filters, err);
  return true;
}

/**
 * The bell's list (handoff 2026-12-23): All / Unread and a group, 20 at a time
 * with Load more while `page < last_page`. Every answer's `unread` goes to the
 * badge. Loading is derived from the read's key rather than set in the effect
 * (this project's lint forbids setState in an effect), so a filter change shows
 * the skeleton until its own answer lands and a late answer can't overwrite it.
 */
export function useNotificationFeed() {
  const [filters, setFilters] = useState<FeedFilters>(ALL_FILTERS);
  const [attempt, setAttempt] = useState(0);
  const [feed, setFeed] = useState<Feed | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const key = keyOf(filters, attempt);
  const current = feed?.key === key ? feed : null;
  const status: FeedStatus = !current ? "loading" : current.error ? "error" : "ready";

  useEffect(() => {
    let cancelled = false;
    const readKey = keyOf(filters, attempt);
    fetchNotifications(queryFor(filters, 1))
      .then((page) => {
        setUnread(page.unread);
        if (!cancelled) setFeed({ key: readKey, items: page.items, page: page.page, lastPage: page.lastPage, error: null });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (refusedFilter(err, filters)) return setFilters(ALL_FILTERS);
        console.error("Could not load notifications", err);
        setFeed({ key: readKey, items: [], page: 1, lastPage: 1, error: extractApiError(err, "Could not load your notifications") });
      });
    return () => {
      cancelled = true;
    };
  }, [filters, attempt]);

  async function loadMore() {
    if (!current || loadingMore || current.page >= current.lastPage) return;
    setLoadingMore(true);
    try {
      const next = await fetchNotifications(queryFor(filters, current.page + 1));
      setUnread(next.unread);
      setFeed((was) =>
        was?.key === current.key
          ? { ...was, items: appendNew(was.items, next.items), page: next.page, lastPage: next.lastPage }
          : was,
      );
    } catch (err) {
      if (refusedFilter(err, filters)) {
        setFilters(ALL_FILTERS);
      } else {
        console.error("Could not load more notifications", err);
        toast.error(extractApiError(err, "Could not load more notifications"));
      }
    } finally {
      setLoadingMore(false);
    }
  }

  /** Local edits after a write, so nothing has to be read again. */
  const patch = useCallback((id: string, changes: Partial<AppNotification>) => {
    setFeed((was) => was && { ...was, items: was.items.map((item) => (item.id === id ? { ...item, ...changes } : item)) });
  }, []);
  const drop = useCallback((id: string) => {
    setFeed((was) => was && { ...was, items: was.items.filter((item) => item.id !== id) });
  }, []);
  const readAll = useCallback(() => {
    setFeed((was) => was && { ...was, items: was.items.map((item) => ({ ...item, read: true })) });
  }, []);

  return {
    filters,
    setTab: (tab: FeedTab) => setFilters((was) => (was.tab === tab ? was : { ...was, tab })),
    setGroup: (group: string) => setFilters((was) => (was.group === group ? was : { ...was, group })),
    items: current?.items ?? [],
    status,
    error: current?.error ?? null,
    retry: () => setAttempt((n) => n + 1),
    canLoadMore: Boolean(current && current.page < current.lastPage),
    loadingMore,
    loadMore,
    patch,
    drop,
    readAll,
  };
}

export type NotificationFeed = ReturnType<typeof useNotificationFeed>;
