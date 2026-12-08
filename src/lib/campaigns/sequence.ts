import { toBool, toNumber, toText, toUtcIso } from "@/lib/api/pick";
import type { EnrollResult, Enrollment, Sequence, SequenceStep, SequenceStepInput } from "@/types/sequence";

/** Sequence rows as seen 2026-12-08 (steps carry a `key`); enrollment rows per the handoff. */
type Row = Record<string, unknown>;

const id = (value: unknown) => (value === null || value === undefined ? "" : toText(value));

function toStep(row: Row): SequenceStep {
  return {
    key: toText(row.key),
    delayDays: toNumber(row.delay_days),
    delayHours: toNumber(row.delay_hours),
    sendIf: toText(row.send_if) || "no_reply",
    subject: toText(row.subject),
    body: typeof row.body === "string" ? row.body : "",
    aiPersonalize: toBool(row.ai_personalize, false),
  };
}

export function toSequence(row: Row): Sequence {
  const steps = Array.isArray(row.steps) ? (row.steps as Row[]) : [];
  return {
    id: id(row.id),
    name: toText(row.name),
    description: toText(row.description),
    status: toText(row.status) || "draft",
    steps: steps.map(toStep),
    requireApproval: toBool(row.require_approval, false),
    senderMailboxId: id(row.sender_mailbox_id),
    senderMailAccountId: id(row.sender_mail_account_id),
    detectsReplies: toBool(row.detects_replies, false),
    enrolledCount: toNumber(row.enrolled_count),
    repliedCount: toNumber(row.replied_count),
    sentCount: toNumber(row.sent_count),
    activeCount: toNumber(row.active_count),
    updatedAt: toUtcIso(row.updated_at),
  };
}

/** A step as the write takes it; the API keeps its own keys. */
export const toStepInput = (step: SequenceStep): SequenceStepInput => ({
  delay_days: step.delayDays,
  delay_hours: step.delayHours,
  send_if: step.sendIf,
  subject: step.subject.trim(),
  body: step.body,
  ai_personalize: step.aiPersonalize,
});

export function toEnrollment(row: Row): Enrollment {
  return {
    id: id(row.id),
    email: toText(row.email),
    name: toText(row.name),
    step: toNumber(row.step),
    replied: toBool(row.replied, false),
    status: toText(row.status),
    nextAt: toUtcIso(row.next_at),
    lastSentAt: toUtcIso(row.last_sent_at),
    createdAt: toUtcIso(row.created_at),
  };
}

/** `{added, skipped}`: counts, or lists whose length is the count. */
export function toEnrollResult(data: unknown): EnrollResult {
  const body = (data ?? {}) as Row;
  const count = (value: unknown) => (Array.isArray(value) ? value.length : toNumber(value));
  return { added: count(body.added), skipped: count(body.skipped) };
}

/** "Wait 2 days, 3 hours", "Send straight away". */
export function delayLabel(days: number, hours: number): string {
  const parts = [days && `${days} day${days === 1 ? "" : "s"}`, hours && `${hours} hour${hours === 1 ? "" : "s"}`].filter(Boolean);
  return parts.length ? `Wait ${parts.join(", ")}` : "Send straight away";
}
