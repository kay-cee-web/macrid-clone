import { isAxiosError } from "axios";
import type { AppNotification, NotificationQuery } from "@/types/notification";

/**
 * Pure helpers for the bell's list (handoff 2026-12-23): its filters, paging
 * and the small bits of geometry the row menu needs.
 */

/** Rows per request; Load more asks for the next page while `page < last_page`. */
export const PER_PAGE = 20;
/** How long a deleted row fades before it leaves the list. */
export const FADE_MS = 200;

export type FeedTab = "all" | "unread";
/** `group` is "all" or a server group key (`payments`, `agent`, `autopilot`…). */
export type FeedFilters = { tab: FeedTab; group: string };

export const ALL_FILTERS: FeedFilters = { tab: "all", group: "all" };

export const isFiltered = (filters: FeedFilters) => filters.tab !== "all" || filters.group !== "all";

export const queryFor = (filters: FeedFilters, page: number): NotificationQuery => ({
  unread: filters.tab === "unread",
  group: filters.group === "all" ? undefined : filters.group,
  page,
  perPage: PER_PAGE,
});

/** The HTTP status of a failed call: 404 is a gone row, 422 a bad filter. */
export const hasStatus = (err: unknown, status: number) => isAxiosError(err) && err.response?.status === status;

/** Page 2 can repeat a row page 1 had when something new arrived in between, so ids already shown are skipped. */
export function appendNew(items: AppNotification[], more: AppNotification[]): AppNotification[] {
  const seen = new Set(items.map((item) => item.id));
  return [...items, ...more.filter((item) => !seen.has(item.id))];
}

export const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, Math.max(0, ms)));

/** Marks the list's scroll box, so a row's menu can measure the room it has. */
export const SCROLL_BOX_ATTR = "data-notification-scroll";

/**
 * Which way a row's (…) menu should open. `ui/Menu` drops an absolute box under
 * its trigger, and the list scrolls, so a menu on the last visible row would be
 * cut off at the list's bottom edge; it opens upward when there's more room above.
 */
export function menuSide(trigger: HTMLElement, height: number): "top" | "bottom" {
  const box = trigger.closest(`[${SCROLL_BOX_ATTR}]`)?.getBoundingClientRect();
  const rect = trigger.getBoundingClientRect();
  const below = (box?.bottom ?? window.innerHeight) - rect.bottom;
  const above = rect.top - (box?.top ?? 0);
  return below < height && above > below ? "top" : "bottom";
}
