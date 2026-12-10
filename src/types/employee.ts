/**
 * Role routines (handoff 2026-12-07; roles seen 2026-12-08, 15 of them). v2
 * makes them Workbench role cards that start an ordinary agent.
 */
export type EmployeeSchedule = {
  /** 1 = Monday … 7 = Sunday. */
  days: number[];
  hour: number;
  minute: number;
};

export type EmployeeRole = {
  role: string;
  label: string;
  defaultName: string;
  /** Run the business, Grow revenue, Keep customers, Custom. */
  group: string;
  about: string;
  outcomes: string[];
  /** What it works in: creativeklux, woxelo, mailbox, payments. */
  needs: string[];
  /** Prose, one line per need that isn't connected yet; hiring is refused until it is. */
  missing: string[];
  defaultSchedule: EmployeeSchedule;
  /** "Anything else": the duties are the job description. */
  needsDuties: boolean;
};
