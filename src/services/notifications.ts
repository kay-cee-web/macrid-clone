import { api } from "@/lib/api/client";
import { assertEnvelope } from "@/lib/api/errors";
import { toNumber } from "@/lib/api/pick";
import { toNotificationPage, toSettings } from "@/lib/notifications/normalize";
import type { NotificationPage, NotificationQuery, NotificationSettings, SettingsPatch } from "@/types/notification";

/**
 * Account notifications (handoff 2026-12-07; every route probed 2026-12-08).
 * The writes answer with the new unread count, which the bell's store takes as
 * is rather than asking again.
 */
const unreadOf = (data: unknown) => toNumber((data as { unread?: unknown } | null)?.unread);

/** Newest first. `per_page` tops out at 100; `group` and `unread` filter on the server. */
export async function fetchNotifications(query: NotificationQuery = {}): Promise<NotificationPage> {
  const params = {
    per_page: query.perPage ?? 20,
    page: query.page ?? 1,
    ...(query.unread && { unread: 1 }),
    ...(query.group && { group: query.group }),
  };
  const { data } = await api.get("/notifications", { params });
  assertEnvelope(data, "Could not load your notifications");
  return toNotificationPage(data);
}

export async function fetchUnreadCount(): Promise<number> {
  const { data } = await api.get("/notifications/unread-count");
  assertEnvelope(data, "Could not check your notifications");
  return unreadOf(data);
}

/** Returns the unread count after the change. */
export async function markNotificationRead(id: string): Promise<number> {
  const { data } = await api.post(`/notifications/${encodeURIComponent(id)}/read`);
  assertEnvelope(data, "Could not mark that notification read");
  return unreadOf(data);
}

export async function markAllNotificationsRead(): Promise<void> {
  const { data } = await api.post("/notifications/read-all");
  assertEnvelope(data, "Could not mark your notifications read");
}

/** Returns the unread count after the change. */
export async function deleteNotification(id: string): Promise<number> {
  const { data } = await api.delete(`/notifications/${encodeURIComponent(id)}`);
  assertEnvelope(data, "Could not delete that notification");
  return unreadOf(data);
}

export async function fetchNotificationSettings(): Promise<NotificationSettings> {
  const { data } = await api.get("/notifications/settings");
  assertEnvelope(data, "Could not load your notification settings");
  return toSettings(data);
}

/** Sends only what changed, e.g. `{events: {refund: {email: false}}}`. */
export async function saveNotificationSettings(patch: SettingsPatch): Promise<void> {
  const { data } = await api.put("/notifications/settings", patch);
  assertEnvelope(data, "Could not save your notification settings");
}
