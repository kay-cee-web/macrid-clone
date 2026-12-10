/**
 * Words for schedules (handoff v2). Status pills reuse `automationStatus` in
 * `data/autopilot.ts` (On green, Paused amber, Draft grey, Stopped red).
 */
export const SCHEDULE_FILTERS = [
  { value: "", label: "All" },
  { value: "active", label: "On" },
  { value: "paused", label: "Paused" },
  { value: "error", label: "Stopped" },
];

/** Who hears about each run. `none` says nothing. */
export function deliverWords(deliverTo: string): string {
  if (deliverTo === "owner") return "Reports to you on WhatsApp";
  if (deliverTo === "whatsapp") return "Reports on WhatsApp";
  if (deliverTo === "telegram") return "Reports on Telegram";
  return "";
}

/** The kind, for screen readers and the icon's title. */
export const kindWords = (kind: string) =>
  kind === "flow" ? "Step-by-step automation" : kind === "task" ? "Scheduled task" : "Scheduled routine";

export const SCHEDULE_CAPTION = "To change what it does, tell the agent in chat.";

/** The Agent hub's green line (handoff v2): "Runs Weekdays 8:00", plus " · 1 more"; "" when it runs nothing. */
export function runsWords({ count, summary }: { count: number; summary: string }): string {
  if (count <= 0) return "";
  const more = count > 1 ? ` · ${count - 1} more` : "";
  return `${summary ? `Runs ${summary}` : "Runs on its own"}${more}`;
}
