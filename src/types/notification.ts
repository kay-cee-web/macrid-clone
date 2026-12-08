/**
 * Account notifications (handoff 2026-12-07): the bell, the Notifications page
 * and Settings → Notifications. Named `AppNotification` so it never shadows the
 * browser's own `Notification`.
 */
export type NotificationLevel = "info" | "success" | "warning" | "error";

export type AppNotification = {
  id: string;
  event: string;
  level: NotificationLevel;
  title: string;
  body: string;
  /** A path inside this app, or "" when there's nowhere to go. */
  link: string;
  /** A burst of the same event (an import, a sales rush) is one entry with a count. */
  count: number;
  read: boolean;
  createdAt: string;
};

export type NotificationPage = {
  items: AppNotification[];
  unread: number;
  page: number;
  lastPage: number;
  total: number;
};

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
