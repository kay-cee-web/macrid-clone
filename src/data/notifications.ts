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
  autopilot: "Automations",
  agent: "Agent",
};

export const groupLabel = (key: string) =>
  GROUP_LABELS[key] ?? key.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());

/** The columns Settings offers. In-app alerts are Briefing (handoff v2), so only email and chat are a choice. */
export const CHANNEL_COLUMNS: { key: NotificationChannel; label: string }[] = [
  { key: "email", label: "Email" },
  { key: "chat", label: "Chat" },
];
