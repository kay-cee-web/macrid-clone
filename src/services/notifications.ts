import { api } from "@/lib/api/client";
import { assertEnvelope } from "@/lib/api/errors";
import { hasSettings, toNotificationPage, toSettings, unreadOf } from "@/lib/notifications/normalize";
import type {
  NotificationPage, NotificationQuery, NotificationSettings, SettingsPatch,
} from "@/types/notification";

/**
 * Account notifications (handoff 2026-12-23): the bell's list, its unread
 * count and the read/delete writes, then Settings → Notifications. Every bell
 * route answers with the new `unread`, which the badge's store takes as is.
 */

/** Newest first. `per_page` is 1–100; `unread` and `group` filter on the server (a bad filter is a 422). */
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

/** Returns the unread count after the change. A gone row is a 404 "Notification not found.". */
export async function markNotificationRead(id: string): Promise<number> {
  const { data } = await api.post(`/notifications/${encodeURIComponent(id)}/read`);
  assertEnvelope(data, "Could not mark that notification as read");
  return unreadOf(data);
}

/** `{status, marked, unread}`; returns `unread`. */
export async function markAllNotificationsRead(): Promise<number> {
  const { data } = await api.post("/notifications/read-all");
  assertEnvelope(data, "Could not mark your notifications as read");
  return unreadOf(data);
}

/** Returns the unread count after the change. A gone row is a 404 "Notification not found.". */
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

/**
 * Sends only what changed, e.g. `{events: {refund: {email: false}}}`, and
 * returns the saved settings from `{status, settings}` — or null when the
 * answer carries none, so the caller keeps what it shows. An invalid
 * `email_to` is a 422 with `errors.email_to`.
 */
export async function saveNotificationSettings(patch: SettingsPatch): Promise<NotificationSettings | null> {
  const { data } = await api.put("/notifications/settings", patch);
  assertEnvelope(data, "Could not save your notification settings");
  return hasSettings(data) ? toSettings(data) : null;
}
