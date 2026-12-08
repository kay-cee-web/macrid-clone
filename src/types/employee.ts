/**
 * AI employees (handoff 2026-12-07). Roles were seen 2026-12-08 (15 of them);
 * no employee has been hired on the probe account, so the employee and shift
 * rows are the doc's.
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

export type Employee = {
  id: string;
  agentId: string;
  role: string;
  roleLabel: string;
  displayName: string;
  duties: string;
  schedule: EmployeeSchedule;
  isActive: boolean;
  nextShiftAt: string;
  lastShiftAt: string;
  shiftCount: number;
  lastError: string;
};

export type EmployeeInput = {
  role?: string;
  display_name?: string;
  duties?: string;
  is_active?: boolean;
  schedule?: EmployeeSchedule;
};

export type Shift = {
  id: string;
  status: string;
  /** What it did, written for the owner. */
  report: string;
  error: string;
  /** Sent to the owner on WhatsApp, Telegram or Slack. */
  delivered: boolean;
  ms: number;
  createdAt: string;
};

/** `POST /employees/{id}/shift` (20–60 seconds). */
export type ShiftResult = { report: string; delivered: boolean; message: string };
