import {
  ClipboardList, Cpu, Database, House, Inbox, LayoutGrid, ListOrdered, MailCheck, Newspaper, NotebookPen, Plug, Settings,
  Sunrise, TrendingUp, UsersRound, Video, Workflow, Wrench, type LucideIcon,
} from "lucide-react";
import type { BadgeKey } from "@/lib/ui/navBadges";

export type NavItem = {
  href: string;
  label: string;
  Icon: LucideIcon;
  /** Also active on nested routes (/records/customers under /records). */
  matchPrefix?: boolean;
  /** A waiting count shown beside it (`lib/ui/navBadges.ts`). */
  badge?: BadgeKey;
};

/** The app's sections, in sidebar order. */
export const MAIN_NAV: NavItem[] = [
  { href: "/", label: "Home", Icon: House },
  { href: "/agents/all", label: "Agent hub", Icon: LayoutGrid },
  { href: "/agents/workbench", label: "Workbench", Icon: Cpu, matchPrefix: true },
  // These three are account-level, not per-agent: they carry no agent id, and
  // what they show — the day's briefing, a call's write-up, a note — belongs to
  // the workspace rather than to whichever agent happened to be open.
  { href: "/briefing", label: "Briefing", Icon: Sunrise, matchPrefix: true },
  { href: "/meetings", label: "Meetings", Icon: Video, matchPrefix: true },
  { href: "/notes", label: "Notes", Icon: NotebookPen, matchPrefix: true },
  { href: "/records", label: "Records", Icon: Database, matchPrefix: true },
];

export type NavGroup = { label: string; items: NavItem[] };

/**
 * The handoff's sidebar groups (2026-12-07), under the main sections in the
 * sidebar, the drawer and the rail — not the phone tab bar, which has room for
 * five. Each item arrives with its page, so none ever leads to a 404; the
 * handoff's order is Automations, Inbox, Employees, Connections, Fixes, Value,
 * then Customers & campaigns.
 */
export const NAV_GROUPS: NavGroup[] = [
  {
    label: "Autopilot",
    items: [
      { href: "/autopilot/automations", label: "Automations", Icon: Workflow, matchPrefix: true },
      { href: "/autopilot/inbox", label: "Inbox", Icon: Inbox, matchPrefix: true, badge: "inbox" },
      { href: "/autopilot/employees", label: "Employees", Icon: UsersRound, matchPrefix: true },
      { href: "/autopilot/connections", label: "Connections", Icon: Plug, matchPrefix: true },
      { href: "/autopilot/fixes", label: "Fixes", Icon: Wrench, matchPrefix: true, badge: "fixes" },
      { href: "/autopilot/value", label: "Value", Icon: TrendingUp, matchPrefix: true },
    ],
  },
  {
    label: "Customers & campaigns",
    items: [
      { href: "/customers/forms", label: "Forms", Icon: ClipboardList, matchPrefix: true },
      { href: "/customers/replies", label: "Replies", Icon: MailCheck, matchPrefix: true, badge: "replies" },
      { href: "/customers/sequences", label: "Sequences", Icon: ListOrdered, matchPrefix: true },
      { href: "/customers/newsletters", label: "Newsletters & one-sends", Icon: Newspaper, matchPrefix: true },
    ],
  },
];

/** The sidebar keeps Settings in its footer; the phone tab bar gives it a tab of its own. */
export const SETTINGS_NAV: NavItem = { href: "/settings", label: "Settings", Icon: Settings, matchPrefix: true };
