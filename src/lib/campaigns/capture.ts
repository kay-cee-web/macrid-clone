import { toBool, toNumber, toText, toUtcIso } from "@/lib/api/pick";
import type { Capture, CaptureSetup, CaptureSource } from "@/types/capture";

/**
 * Capture-source rows as seen 2026-12-08 (`follow_up_scores` comes back as an
 * array but is sent as "high,medium"); capture rows per the handoff. Dates are
 * UTC with no zone marker.
 */
type Row = Record<string, unknown>;

const id = (value: unknown) => (value === null || value === undefined ? "" : toText(value));
const texts = (value: unknown) => (Array.isArray(value) ? value.map(toText).filter(Boolean) : []);

/** An array, or the "high,medium" string the write takes. */
function toScores(value: unknown): string[] {
  const list = Array.isArray(value) ? value : toText(value).split(",");
  return list.map((score) => toText(score).toLowerCase()).filter(Boolean);
}

export function toCaptureSource(row: Row): CaptureSource {
  return {
    id: id(row.id),
    name: toText(row.name),
    kind: toText(row.kind),
    captureUrl: toText(row.capture_url),
    listId: id(row.list_id),
    about: toText(row.about),
    replyEnabled: toBool(row.reply_enabled, false),
    replyInstructions: toText(row.reply_instructions),
    approvalRequired: toBool(row.approval_required, true),
    senderMailboxId: id(row.sender_mailbox_id),
    senderMailAccountId: id(row.sender_mail_account_id),
    followUpSequenceId: id(row.follow_up_sequence_id),
    followUpScores: toScores(row.follow_up_scores),
    sheetEnabled: toBool(row.sheet_enabled, false),
    sheetUrl: toText(row.sheet_url),
    isActive: toBool(row.is_active, true),
    capturedCount: toNumber(row.captured_count),
    lastCapturedAt: toUtcIso(row.last_captured_at),
    lastError: toText(row.last_error),
  };
}

export function toCaptureSetup(data: unknown): CaptureSetup {
  const body = (data ?? {}) as Row;
  return { captureUrl: toText(body.capture_url), steps: texts(body.steps), script: typeof body.script === "string" ? body.script : "" };
}

/** Form answers as pairs; an answer that is a list reads "a, b". */
function toFields(value: unknown): [string, string][] {
  if (!value || typeof value !== "object" || Array.isArray(value)) return [];
  return Object.entries(value as Row).map(([question, answer]) => [
    question,
    Array.isArray(answer) ? answer.map(toText).join(", ") : toText(answer),
  ]);
}

export function toCapture(row: Row): Capture {
  return {
    id: id(row.id),
    sourceId: id(row.source_id),
    name: toText(row.name),
    email: toText(row.email),
    phone: toText(row.phone),
    company: toText(row.company),
    message: toText(row.message),
    fields: toFields(row.fields),
    valid: toBool(row.valid, true),
    problems: texts(row.problems),
    score: toText(row.score).toLowerCase(),
    scoreReason: toText(row.score_reason),
    status: toText(row.status),
    createdAt: toUtcIso(row.created_at),
  };
}
