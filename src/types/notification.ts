/**
 * Account notifications (handoff 2026-12-23): the bell in the top bar and
 * Settings → Notifications. The server saves every one for the bell, then also
 * sends it by email and chat as the settings allow. Named `AppNotification` so
 * it never shadows the browser's own `Notification`.
 */
export type NotificationLevel = "info" | "success" | "warning" | "error";

export type AppNotification = {
  id: string;
  event: string;
  level: NotificationLevel;
  title: string;
  body: string;
  /** As the server sent it: an app path, a full https link, or "" for none. Checked before it's followed. */
  link: string;
  /** A burst of the same event (customers added, form submissions, payments) is one entry with a count. */
  count: number;
  read: boolean;
  createdAt: string;
  /** Moves on as a burst grows, so the bell dates rows by this; falls back to `createdAt`. */
  updatedAt: string;
};

export type NotificationPage = {
  items: AppNotification[];
  unread: number;
  page: number;
  lastPage: number;
  total: number;
};

/** `GET /notifications` filters; `group` is a key (`payments`, `agent`, `autopilot`…). */
export type NotificationQuery = { unread?: boolean; group?: string; page?: number; perPage?: number };

/** Where a notification can go. In app is the bell. */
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
