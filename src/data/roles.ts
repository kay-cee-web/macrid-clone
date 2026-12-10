import { AppWindow, CreditCard, Globe, Mail, Palette, Sparkles, type LucideIcon } from "lucide-react";
import { CATEGORIES } from "@/data/ideas";
import { coverOf } from "@/data/ideas/covers";
import type { IdeaCategory } from "@/types/idea";
import type { RoleSchedule } from "@/types/workbenchRole";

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
export function scheduleWords({ days, hour, minute }: RoleSchedule): string {
  if (!days.length) return "No days picked";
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

/** "Set up a Data Analyst", "Set up an Executive Assistant". */
export const setUpTitle = (label: string) => `Set up ${/^[aeiou]/i.test(label) ? "an" : "a"} ${label}`;

/**
 * What a role works in, and how the card fixes it when it's missing (handoff
 * v2): the apps and a mailbox connect in place through the connector flows;
 * payments go to Records › Payments, where all six providers are.
 */
export const NEEDS: Record<string, { label: string; Icon: LucideIcon; action: string; connector?: string; href?: string }> = {
  creativeklux: { label: "Creativeklux", Icon: Palette, action: "Connect Creativeklux", connector: "creativeklux" },
  woxelo: { label: "Woxelo", Icon: Globe, action: "Connect Woxelo", connector: "woxelo" },
  ebunode: { label: "Ebunode", Icon: AppWindow, action: "Connect Ebunode", connector: "ebunode" },
  mailbox: { label: "A mailbox", Icon: Mail, action: "Connect a mailbox", connector: "mailbox" },
  payments: { label: "A payment account", Icon: CreditCard, action: "Connect payments", href: "/records/payments" },
};

/**
 * The needs a role is still missing. `missing[]` is prose ("Connect
 * Creativeklux in Connectors"), so each need is matched by name inside it.
 */
export function missingNeeds(needs: string[], missing: string[]): string[] {
  const text = missing.join(" ").toLowerCase();
  const words: Record<string, string> = { mailbox: "mailbox", payments: "payment" };
  return needs.filter((need) => text.includes(words[need] ?? need));
}

const isCategory = (value: string): value is IdeaCategory => (CATEGORIES as string[]).includes(value);

/** A role's cover look: its category's, or a neutral one for Custom. */
export const roleLook = (category: string) =>
  isCategory(category) ? coverOf(category) : { Icon: Sparkles, glow: "from-accent via-violet/60", tint: "bg-accent" };
