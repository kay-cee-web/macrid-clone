import type { Paged, SenderIds } from "./campaigns";

/**
 * Follow-up sequences (handoff 2026-12-07). A sequence and its steps were seen
 * 2026-12-08; no enrollment has been, so its fields are the doc's.
 */
export type SequenceStep = {
  /** The backend's own ("s1", "s2"); "" for a step added in the builder. */
  key: string;
  delayDays: number;
  delayHours: number;
  /** no_reply (default), replied or always. */
  sendIf: string;
  subject: string;
  body: string;
  /** 1 token per email. */
  aiPersonalize: boolean;
};

export type Sequence = {
  id: string;
  name: string;
  description: string;
  /** draft, active or paused. */
  status: string;
  steps: SequenceStep[];
  requireApproval: boolean;
  senderMailboxId: string;
  senderMailAccountId: string;
  detectsReplies: boolean;
  enrolledCount: number;
  repliedCount: number;
  sentCount: number;
  /** On it now. */
  activeCount: number;
  updatedAt: string;
};

export type SequenceStepInput = {
  delay_days: number;
  delay_hours: number;
  send_if: string;
  subject: string;
  body: string;
  ai_personalize: boolean;
};

export type SequenceInput = Partial<SenderIds> & {
  name?: string;
  description?: string | null;
  steps?: SequenceStepInput[];
  require_approval?: boolean;
};

export type Enrollment = {
  id: string;
  email: string;
  name: string;
  /** The step they're on, counted from 1. */
  step: number;
  replied: boolean;
  status: string;
  nextAt: string;
  lastSentAt: string;
  createdAt: string;
};

export type EnrollmentPage = Paged<Enrollment>;

/** One of the three: a whole list, picked customers, or pasted people. */
export type EnrollInput = { list_id: number } | { lead_ids: number[] } | { people: { email: string; name?: string }[] };

export type EnrollResult = { added: number; skipped: number };
