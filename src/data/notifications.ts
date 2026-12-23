import type { NotificationChannel } from "@/types/notification";

/**
 * Event labels come from `GET /notifications/settings`; the groups arrive as
 * bare keys, so their headings are ours (handoff 2026-12-23). A group we don't
 * know is titled from its key, so a new one never renders blank.
 */
const GROUP_LABELS: Record<string, string> = {
  payments: "Payments",
  customers: "Customers",
  inbox: "Inbox",
  campaigns: "Campaigns",
  autopilot: "Ongoing work",
  agent: "Agents",
};

export const groupLabel = (key: string) =>
  GROUP_LABELS[key] ?? key.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());

/** The bell's group chips, in the handoff's order; each value is sent as `group=`. */
export const BELL_GROUPS: { value: string; label: string }[] = [
  { value: "all", label: "All" },
  ...["payments", "customers", "inbox", "campaigns", "agent", "autopilot"].map((value) => ({ value, label: groupLabel(value) })),
];

/** The event table's columns, Bell first. */
export const CHANNEL_COLUMNS: { key: NotificationChannel; label: string }[] = [
  { key: "in_app", label: "Bell" },
  { key: "email", label: "Email" },
  { key: "chat", label: "Chat" },
];

/** The bell's gear goes here. */
export const NOTIFICATION_SETTINGS_HREF = "/settings?section=notifications";

/** Chat notifications go to the Briefing channel; there's no separate Briefing settings screen, so this is Briefing itself. */
export const BRIEFING_HREF = "/briefing";
