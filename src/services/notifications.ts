import { api } from "@/lib/api/client";
import { assertEnvelope } from "@/lib/api/errors";
import { toSettings } from "@/lib/notifications/normalize";
import type { NotificationSettings, SettingsPatch } from "@/types/notification";

/**
 * Notification settings (handoff v2, 2026-12-09). Alerts themselves show in
 * Briefing and go out by email and chat; the list, unread-count and read
 * routes are gone, so only the settings are read and written here.
 */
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
