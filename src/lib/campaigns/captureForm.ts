import { senderIds, senderValueOf } from "@/lib/campaigns/sender";
import type { SenderValue } from "@/types/campaigns";
import type { CaptureSource, CaptureSourceInput } from "@/types/capture";

/**
 * The create/edit form for a capture source and the body it sends. The whole
 * form goes on every save; the API ignores nothing it was given, so an empty
 * list means "make one" only when creating.
 */
export type CaptureFormValues = {
  name: string;
  kind: string;
  listId: string;
  about: string;
  replyEnabled: boolean;
  replyInstructions: string;
  approvalRequired: boolean;
  /** Null until picked: the form shows and sends the default sender. */
  sender: SenderValue | null;
  sequenceId: string;
  scores: string[];
  sheetEnabled: boolean;
};

/** A new form starts as the handoff's defaults: approval on, warm customers (High, Medium) followed up. */
export function captureFormFrom(source?: CaptureSource | null, firstKind = "website"): CaptureFormValues {
  return {
    name: source?.name ?? "",
    kind: source?.kind ?? firstKind,
    listId: source?.listId ?? "",
    about: source?.about ?? "",
    replyEnabled: source?.replyEnabled ?? true,
    replyInstructions: source?.replyInstructions ?? "",
    approvalRequired: source?.approvalRequired ?? true,
    sender: source ? senderValueOf(source) || null : null,
    sequenceId: source?.followUpSequenceId ?? "",
    scores: source?.followUpScores.length ? source.followUpScores : ["high", "medium"],
    sheetEnabled: source?.sheetEnabled ?? false,
  };
}

export function captureInput(values: CaptureFormValues, sender: SenderValue): CaptureSourceInput {
  return {
    name: values.name.trim(),
    kind: values.kind,
    list_id: values.listId ? Number(values.listId) : null,
    about: values.about.trim() || null,
    reply_enabled: values.replyEnabled,
    reply_instructions: values.replyInstructions.trim() || null,
    approval_required: values.approvalRequired,
    ...senderIds(sender),
    follow_up_sequence_id: values.sequenceId ? Number(values.sequenceId) : null,
    // Never sent empty: the API refuses "" here (probed 2026-12-08).
    ...(values.scores.length > 0 && { follow_up_scores: values.scores.join(",") }),
    sheet_enabled: values.sheetEnabled,
  };
}

export function captureProblems(values: CaptureFormValues): Record<string, string> {
  const problems: Record<string, string> = {};
  if (!values.name.trim()) problems.name = "Name the form.";
  if (values.sequenceId && !values.scores.length) problems.scores = "Pick who goes on the sequence.";
  return problems;
}
