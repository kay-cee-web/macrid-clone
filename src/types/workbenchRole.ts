/**
 * Workbench role cards (handoff v2, 2026-12-09; `GET /workbench/roles` seen
 * live 2026-12-10, 15 roles). Picking one and naming it starts an ordinary
 * agent that already runs the role's routine.
 */
export type RoleSchedule = {
  /** 1 = Monday … 7 = Sunday. */
  days: number[];
  /** In the user's own time zone. */
  hour: number;
  minute: number;
};

export type WorkbenchRole = {
  role: string;
  label: string;
  defaultName: string;
  /** One of the workflow categories ("Work productivity"…), or "Custom". */
  category: string;
  about: string;
  outcomes: string[];
  /** What it works in: creativeklux, woxelo, mailbox, payments. */
  needs: string[];
  /** Prose, one line per need that isn't connected yet ("Connect Creativeklux in Connectors"). */
  missing: string[];
  /** "ready" or "partly". */
  ready: string;
  defaultSchedule: RoleSchedule;
  /** Custom: what to do is the whole job, so "Anything extra" is required. */
  needsDuties: boolean;
};

/** `POST /workbench/roles/{role}/start` → 201 `{message, agent}`; `summary` reads "Mon, Wed, Fri 9:00". */
export type StartedRole = { message: string; agentId: string; name: string; summary: string };
