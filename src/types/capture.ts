import type { Paged, SenderIds } from "./campaigns";

/**
 * Forms (capture sources) and what they captured (handoff 2026-12-07). A source
 * row was seen 2026-12-08; no capture has been, so its fields are the doc's.
 */
export type CaptureSource = {
  id: string;
  name: string;
  /** google_form, typeform, tally, jotform, website or webhook. */
  kind: string;
  captureUrl: string;
  /** "" when none was picked (the backend then makes a list). */
  listId: string;
  about: string;
  replyEnabled: boolean;
  replyInstructions: string;
  approvalRequired: boolean;
  senderMailboxId: string;
  senderMailAccountId: string;
  followUpSequenceId: string;
  /** Lowercase: high, medium, low. */
  followUpScores: string[];
  sheetEnabled: boolean;
  sheetUrl: string;
  isActive: boolean;
  capturedCount: number;
  /** ISO, UTC. */
  lastCapturedAt: string;
  lastError: string;
};

/** `POST` / `PUT /capture-sources`. `follow_up_scores` is "high,medium", never empty. */
export type CaptureSourceInput = Partial<SenderIds> & {
  name?: string;
  kind?: string;
  list_id?: number | null;
  about?: string | null;
  reply_enabled?: boolean;
  reply_instructions?: string | null;
  approval_required?: boolean;
  follow_up_sequence_id?: number | null;
  follow_up_scores?: string;
  sheet_enabled?: boolean;
  is_active?: boolean;
};

/** `GET /capture-sources/{id}/setup`: `script` only for Google Forms. */
export type CaptureSetup = { captureUrl: string; steps: string[]; script: string };

export type Capture = {
  id: string;
  sourceId: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  message: string;
  /** Every form answer, question → answer. */
  fields: [string, string][];
  valid: boolean;
  problems: string[];
  score: string;
  scoreReason: string;
  status: string;
  createdAt: string;
};

export type CaptureQuery = { sourceId?: string; score?: string; status?: string; search?: string; page?: number; perPage?: number };

export type CapturePage = Paged<Capture>;
