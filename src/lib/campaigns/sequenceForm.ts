import { senderIds, senderValueOf } from "@/lib/campaigns/sender";
import { toStepInput } from "@/lib/campaigns/sequence";
import type { SenderValue } from "@/types/campaigns";
import type { Sequence, SequenceInput, SequenceStep } from "@/types/sequence";

/**
 * The sequence builder's state and the body it saves. Steps get a client id
 * (`uid`) so React can keep them apart while they're added and removed; the
 * API keeps its own `key`s and is sent the steps in order.
 */
export type FormStep = SequenceStep & { uid: string };

export type SequenceDraft = {
  name: string;
  requireApproval: boolean;
  /** Null until picked: the builder shows and sends the default sender. */
  sender: SenderValue | null;
  steps: FormStep[];
};

let counter = 0;
const nextUid = () => `step-${(counter += 1)}`;

/** A new step: two days after the one before, to people who haven't replied. */
export const blankStep = (first = false): FormStep => ({
  uid: nextUid(),
  key: "",
  delayDays: first ? 0 : 2,
  delayHours: 0,
  sendIf: "no_reply",
  subject: "",
  body: "",
  aiPersonalize: false,
});

export function draftFrom(sequence?: Sequence | null): SequenceDraft {
  return {
    name: sequence?.name ?? "",
    requireApproval: sequence?.requireApproval ?? false,
    sender: sequence ? senderValueOf(sequence) || null : null,
    steps: sequence?.steps.length ? sequence.steps.map((step) => ({ ...step, uid: nextUid() })) : [blankStep(true)],
  };
}

export function sequenceInput(draft: SequenceDraft, sender: SenderValue): SequenceInput {
  return {
    name: draft.name.trim(),
    require_approval: draft.requireApproval,
    ...senderIds(sender),
    steps: draft.steps.map(toStepInput),
  };
}

/** True when the draft would save something different from the sequence. */
export function isChanged(sequence: Sequence | null, draft: SequenceDraft, sender: SenderValue): boolean {
  if (!sequence) return true;
  const saved = sequenceInput(draftFrom(sequence), senderValueOf(sequence) || sender);
  return JSON.stringify(saved) !== JSON.stringify(sequenceInput(draft, sender));
}

/** Keyed `name` and `step-<index>-subject|body`, as the builder shows them. */
export function draftProblems(draft: SequenceDraft): Record<string, string> {
  const problems: Record<string, string> = {};
  if (!draft.name.trim()) problems.name = "Name the sequence.";
  draft.steps.forEach((step, index) => {
    if (!step.subject.trim()) problems[`step-${index}-subject`] = "Add a subject.";
    if (!step.body.trim()) problems[`step-${index}-body`] = "Write the email.";
  });
  return problems;
}

/** Inserts text at the caret (or over the selection) of an input or textarea. */
export function insertAt(value: string, text: string, start: number | null, end: number | null) {
  const from = start ?? value.length;
  const to = end ?? from;
  return { value: value.slice(0, from) + text + value.slice(to), caret: from + text.length };
}
