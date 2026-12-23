import type { WebhookEvent } from "@/types/webhook";

/**
 * Reading a webhook's `events` (handoff 2026-12-14). A saved list holds `"*"`
 * (everything), `.*` shortcuts ("payment.*" — the public API sends these) or
 * plain event names. Everything here works from the events the server lists,
 * so a new event shows up without a frontend change.
 */

/** Every event, including ones the server adds later. */
export const ALL_EVENTS = "*";

const isShortcut = (entry: string) => entry.endsWith(".*");
/** "payment.*" → the events whose name starts "payment.". */
const coveredBy = (shortcut: string, events: WebhookEvent[]) =>
  events.filter((event) => event.name.startsWith(shortcut.slice(0, -1)));

/**
 * A saved list as the form edits it: `["*"]` turns the All events switch on;
 * otherwise shortcuts expand into the names they cover, so the boxes show them
 * ticked. Names the server doesn't list are dropped (it drops them on save too).
 */
export function expandEvents(saved: string[], events: WebhookEvent[]): { all: boolean; names: string[] } {
  if (saved.includes(ALL_EVENTS)) return { all: true, names: [] };
  const names = new Set<string>();
  for (const entry of saved) {
    const matches = isShortcut(entry) ? coveredBy(entry, events) : events.filter((event) => event.name === entry);
    for (const event of matches) names.add(event.name);
  }
  return { all: false, names: [...names] };
}

/** "All payments" for "payment.*" (the group of the events it covers), else "All payment events". */
function labelOf(entry: string, events: WebhookEvent[]): string {
  if (!isShortcut(entry)) return events.find((event) => event.name === entry)?.label ?? entry;
  const group = coveredBy(entry, events)[0]?.group;
  return group ? `All ${group.toLowerCase()}` : `All ${entry.slice(0, -2)} events`;
}

/** The Events column: "All events", or the first `shown` labels and "+N more". */
export function eventsSummary(saved: string[], events: WebhookEvent[], shown = 2): string {
  if (saved.includes(ALL_EVENTS)) return "All events";
  const labels = [...new Set(saved.map((entry) => labelOf(entry, events)))];
  if (labels.length === 0) return "No events";
  const rest = labels.length - shown;
  return rest > 0 ? `${labels.slice(0, shown).join(", ")} +${rest} more` : labels.join(", ");
}
