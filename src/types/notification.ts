/**
 * Settings → Notifications (handoff v2, 2026-12-09): what also goes to email
 * and chat. In-app alerts are Briefing now, so `in_app` is read and kept but
 * never offered.
 */

/** Where a notification can go. In app is Briefing. */
export type NotificationChannel = "in_app" | "email" | "chat";

export type EventSetting = { key: string; group: string; label: string } & Record<NotificationChannel, boolean>;

export type NotificationSettings = {
  channels: Record<NotificationChannel, boolean>;
  /** "" means the account email. */
  emailTo: string;
  /** In the backend's order. */
  events: EventSetting[];
  groups: string[];
};

/** What `PUT /notifications/settings` takes: only what changed, in the backend's spelling. */
export type SettingsPatch = {
  channels?: Partial<Record<NotificationChannel, boolean>>;
  email_to?: string | null;
  events?: Record<string, Partial<Record<NotificationChannel, boolean>>>;
};
