"use client";

import { useId } from "react";
import { PlaceholderNote } from "@/components/campaigns/PlaceholderNote";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import type { DraftText } from "@/hooks/useBriefingAction";
import { placeholdersIn } from "@/lib/inbox/text";
import type { BriefingDraft } from "@/types/briefing";

type NeedDraftProps = {
  draft: BriefingDraft;
  value: DraftText;
  onChange: (value: DraftText) => void;
  disabled: boolean;
};

/**
 * The email a card is waiting on, editable in place (handoff v2). The
 * [bracketed] facts the AI couldn't fill are listed under it as it's typed;
 * the backend's 422 is what stops a send, so nothing here blocks the buttons.
 */
export function NeedDraft({ draft, value, onChange, disabled }: NeedDraftProps) {
  const id = useId();
  const placeholders = placeholdersIn(value.subject, value.body);
  // The backend flagged one the pattern doesn't recognise: still say so, until the text is changed.
  const unnamed = !placeholders.length && draft.hasPlaceholder && value.body === draft.body;

  return (
    <div className="grid gap-2 rounded-[10px] border border-line bg-raised/40 p-3">
      {draft.to && (
        <p className="truncate text-xs text-muted">
          To <span className="text-ink">{draft.to}</span>
        </p>
      )}
      <label htmlFor={`${id}-subject`} className="sr-only">
        Subject
      </label>
      <Input
        id={`${id}-subject`}
        value={value.subject}
        onChange={(event) => onChange({ ...value, subject: event.target.value })}
        disabled={disabled}
        className="h-9"
      />
      <label htmlFor={`${id}-body`} className="sr-only">
        Email
      </label>
      <Textarea
        id={`${id}-body`}
        rows={6}
        value={value.body}
        onChange={(event) => onChange({ ...value, body: event.target.value })}
        disabled={disabled}
      />
      <PlaceholderNote placeholders={placeholders} />
      {unnamed && <p className="text-xs text-warn">Fill in the [bracketed] parts before sending.</p>}
    </div>
  );
}
