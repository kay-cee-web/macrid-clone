import { CreditCard, Globe, Mail, Palette, type LucideIcon } from "lucide-react";
import type { PillTone } from "@/components/ui/Pill";
import { INBOX_SETUP_HREF } from "@/data/inbox";
import type { EmployeeSchedule } from "@/types/employee";

/** The handoff's routes (2026-12-07). */
export const EMPLOYEES_HREF = "/autopilot/employees";
export const HIRE_HREF = `${EMPLOYEES_HREF}/hire`;
export const employeeHref = (id: string) => `${EMPLOYEES_HREF}/${encodeURIComponent(id)}`;

/** 1 = Monday … 7 = Sunday, as the schedule stores them. */
export const DAYS = [
  { value: 1, short: "Mon" },
  { value: 2, short: "Tue" },
  { value: 3, short: "Wed" },
  { value: 4, short: "Thu" },
  { value: 5, short: "Fri" },
  { value: 6, short: "Sat" },
  { value: 7, short: "Sun" },
];

const time = (hour: number, minute: number) => `${hour}:${String(minute).padStart(2, "0")}`;

/** "Mon–Fri 8:00", "Mon, Wed, Fri 9:30", "Daily 8:00": runs of three or more days read as a range. */
export function scheduleWords({ days, hour, minute }: EmployeeSchedule): string {
  if (!days.length) return "No shifts";
  if (days.length === 7) return `Daily ${time(hour, minute)}`;
  const short = (day: number) => DAYS[day - 1]?.short ?? "";
  const runs: number[][] = [];
  for (const day of days) {
    const last = runs.at(-1);
    if (last && day === last[last.length - 1] + 1) last.push(day);
    else runs.push([day]);
  }
  const parts = runs.flatMap((run) => (run.length >= 3 ? [`${short(run[0])}–${short(run[run.length - 1])}`] : run.map(short)));
  return `${parts.join(", ")} ${time(hour, minute)}`;
}

/** What a role works in, and where each is connected (the handoff's buttons). */
export const NEEDS: Record<string, { label: string; Icon: LucideIcon; action: string; href: string }> = {
  creativeklux: { label: "Creativeklux", Icon: Palette, action: "Connect Creativeklux", href: "/autopilot/connections" },
  woxelo: { label: "Woxelo", Icon: Globe, action: "Connect Woxelo", href: "/autopilot/connections" },
  mailbox: { label: "A mailbox", Icon: Mail, action: "Connect a mailbox", href: INBOX_SETUP_HREF },
  payments: { label: "A payment account", Icon: CreditCard, action: "Connect a payment account", href: "/records/payments" },
};

/**
 * The needs a role is still missing. `missing[]` is prose ("Connect
 * Creativeklux (Autopilot → API connections)"), so each need is matched by
 * name inside it.
 */
export function missingNeeds(needs: string[], missing: string[]): string[] {
  const text = missing.join(" ").toLowerCase();
  const words: Record<string, string> = { creativeklux: "creativeklux", woxelo: "woxelo", mailbox: "mailbox", payments: "payment" };
  return needs.filter((need) => text.includes(words[need] ?? need));
}

type Label = { label: string; tone: PillTone };

/** Shift statuses aren't listed in the handoff; these are the likely ones, anything else shows as written. */
export function shiftStatus(status: string): Label {
  const known: Record<string, Label> = {
    done: { label: "Done", tone: "good" },
    ok: { label: "Done", tone: "good" },
    success: { label: "Done", tone: "good" },
    running: { label: "Working", tone: "accent" },
    failed: { label: "Failed", tone: "bad" },
    error: { label: "Failed", tone: "bad" },
  };
  return known[status] ?? { label: status ? status.charAt(0).toUpperCase() + status.slice(1) : "—", tone: "neutral" };
}
