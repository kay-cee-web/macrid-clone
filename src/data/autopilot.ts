import {
  Bell, CalendarPlus, Clock, GitBranch, Globe, ListOrdered, ListPlus, Mail, Megaphone, MessageCircle, MessageSquare,
  OctagonX, Plug, Search, Sparkles, UserPlus, Wrench, type LucideIcon,
} from "lucide-react";
import type { PillTone } from "@/components/ui/Pill";

/** Routes the backend's notification links point at (handoff 2026-12-07). */
export const AUTOMATIONS_HREF = "/autopilot/automations";
export const NEW_AUTOMATION_HREF = `${AUTOMATIONS_HREF}/new`;
export const FIXES_HREF = "/autopilot/fixes";
export const VALUE_HREF = "/autopilot/value";
export const SUGGESTIONS_HREF = "/autopilot/suggestions";
export const automationHref = (id: string) => `${AUTOMATIONS_HREF}/${encodeURIComponent(id)}`;
export const runHref = (id: string) => `/autopilot/runs/${encodeURIComponent(id)}`;
/** The builder, opened on a draft that already exists (a suggestion's, or one being finished). */
export const builderHref = (id: string) => `${NEW_AUTOMATION_HREF}?id=${encodeURIComponent(id)}`;

type Label = { label: string; tone: PillTone };
const lookup = (table: Record<string, Label>) => (value: string): Label =>
  table[value] ?? { label: value ? value.charAt(0).toUpperCase() + value.slice(1).replace(/_/g, " ") : "—", tone: "neutral" };

/** The handoff's status table, used everywhere. */
export const automationStatus = lookup({
  draft: { label: "Draft", tone: "neutral" },
  active: { label: "On", tone: "good" },
  paused: { label: "Paused", tone: "warn" },
  error: { label: "Stopped", tone: "bad" },
});

export const runStatus = lookup({
  queued: { label: "Running", tone: "accent" },
  running: { label: "Running", tone: "accent" },
  waiting: { label: "Waiting", tone: "accent" },
  waiting_fix: { label: "Needs you", tone: "warn" },
  done: { label: "Done", tone: "good" },
  partial: { label: "Done, some skipped", tone: "warn" },
  failed: { label: "Failed", tone: "bad" },
});

export const runStepStatus = lookup({
  done: { label: "Done", tone: "good" },
  failed: { label: "Failed", tone: "bad" },
  skipped: { label: "Skipped", tone: "warn" },
  simulated: { label: "Test only", tone: "neutral" },
});

export const fixStatus = lookup({
  proposed: { label: "Needs you", tone: "warn" },
  auto: { label: "Fixed automatically", tone: "good" },
  approved: { label: "Fix applied", tone: "good" },
  applied: { label: "Fix applied", tone: "good" },
  rejected: { label: "Kept paused", tone: "neutral" },
});

/** Still going: poll the run every 3 seconds. */
export const isRunLive = (status: string) => status === "queued" || status === "running";
/** Finished or stuck: Replay is offered. */
export const canReplay = (status: string) => ["failed", "partial", "done", "waiting_fix"].includes(status);

export const AUTOMATION_FILTERS = [
  { value: "", label: "All" },
  { value: "active", label: "On" },
  { value: "draft", label: "Draft" },
  { value: "paused", label: "Paused" },
  { value: "error", label: "Stopped" },
];

export const EXAMPLE_PROMPTS = [
  "When someone pays, email them the onboarding guide and book a check-in for day 7",
  "Every Monday at 9, find 20 new dentists in Austin and add them to my prospects list",
  "When an email arrives asking for a quote, add the sender as a customer and tell me on WhatsApp",
];

const STEP_ICONS: Record<string, LucideIcon> = {
  wait: Clock, condition: GitBranch, notify: Bell, ask_agent: Sparkles, http: Plug, stop: OctagonX,
};
const TOOL_ICONS: Record<string, LucideIcon> = {
  send_email: Mail, send_sms: MessageSquare, send_whatsapp: MessageCircle, search_leads: Search, search_contacts: Search,
  find_prospects: Search, create_lead: UserPlus, enrich_lead: UserPlus, create_list: ListPlus, add_to_list: ListPlus,
  book_appointment: CalendarPlus, web_search: Globe, fetch_page: Globe, enroll_in_sequence: ListOrdered, post_to_channel: Megaphone,
};

export const stepIcon = (type: string, tool: string): LucideIcon =>
  type === "tool" ? TOOL_ICONS[tool] ?? Wrench : STEP_ICONS[type] ?? Wrench;
