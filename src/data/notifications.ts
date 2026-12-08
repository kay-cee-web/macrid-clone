import type { NotificationChannel } from "@/types/notification";

/**
 * Event labels come from `GET /notifications/settings`; the groups arrive as
 * bare keys, so their headings are ours. A group we don't know is titled from
 * its key, so a new one never renders blank.
 */
const GROUP_LABELS: Record<string, string> = {
  payments: "Payments",
  customers: "Customers",
  inbox: "Inbox",
  campaigns: "Campaigns",
  autopilot: "Autopilot",
  agent: "Agent",
};

export const groupLabel = (key: string) =>
  GROUP_LABELS[key] ?? key.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());

/** The Notifications page's chips: `?unread=1` or `?group=` on the server. */
export const NOTIFICATION_FILTERS = [
  { value: "all", label: "All" },
  { value: "unread", label: "Unread" },
  ...Object.entries(GROUP_LABELS).map(([value, label]) => ({ value, label })),
];

export const CHANNEL_COLUMNS: { key: NotificationChannel; label: string }[] = [
  { key: "in_app", label: "In app" },
  { key: "email", label: "Email" },
  { key: "chat", label: "Chat" },
];
