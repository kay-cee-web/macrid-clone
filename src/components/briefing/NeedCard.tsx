"use client";

import { useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Pill } from "@/components/ui/Pill";
import { useBriefingAction, type DraftText } from "@/hooks/useBriefingAction";
import {
  askInstruction,
  canChange,
  canDraft,
  draftInstruction,
  handledInstruction,
  notTodayInstruction,
} from "@/lib/briefing/instructions";
import type { BriefingAction, BriefingNeed } from "@/types/briefing";
import { NeedActions } from "./NeedActions";
import { NeedDraft } from "./NeedDraft";

type NeedCardProps = {
  need: BriefingNeed;
  /** Hands one sentence to the agent (the older kinds). */
  onAct: (instruction: string) => void;
  /** Reload the briefing with `?refresh=1` after one of the card's own buttons ran. */
  onDone: () => void;
};

/**
 * One thing that needs the user today.
 *
 * The coloured left edge is the only one in the briefing: `Today` and `Worth
 * knowing` stay quiet so this reads as the urgent section at a glance. The
 * source is a neutral pill rather than a colour per vendor — a coloured badge
 * beside an urgent item reads as severity, and provenance is not severity.
 *
 * v2's kinds (an inbox reply, a reply to approve, an automation fix or stop)
 * carry their own buttons and sometimes the email itself, editable here. The
 * older kinds hand a sentence to the agent and open the chat on it, so the
 * user sees the work happen; a card the agent can't change offers only a
 * question (see `canChange`).
 */
export function NeedCard({ need, onAct, onDone }: NeedCardProps) {
  // A reply's body repeats its subject; the draft below already shows it.
  const body = need.draft && need.body === need.draft.subject ? "" : need.body;

  return (
    <article className="flex flex-col gap-2 rounded-[14px] border border-line border-l-2 border-l-bad bg-surface p-4">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {need.source && <Pill>{need.source}</Pill>}
        {/* Why it is here *today*. Never dropped — without it the user has to work out the urgency themselves. */}
        {need.why && <span className="text-xs text-muted">{need.why}</span>}
      </div>

      <h3 className="text-[15px] font-semibold leading-snug tracking-tight text-ink">{need.title}</h3>
      {body && <p className="text-sm leading-relaxed text-muted">{body}</p>}

      {need.actions.length ? <OwnActions need={need} onDone={onDone} /> : <AgentActions need={need} onAct={onAct} />}
    </article>
  );
}

/** The payload's own buttons, with the draft they send. A failure stays on the card. */
function OwnActions({ need, onDone }: { need: BriefingNeed; onDone: () => void }) {
  const { running, run } = useBriefingAction(onDone);
  const [text, setText] = useState<DraftText>({ subject: need.draft?.subject ?? "", body: need.draft?.body ?? "" });
  const [error, setError] = useState<string | null>(null);
  const edited = Boolean(need.draft) && (text.subject !== need.draft?.subject || text.body !== need.draft?.body);

  async function onRun(action: BriefingAction, instruction: string) {
    setError(null);
    setError(await run({ action, kind: need.kind, ref: need.ref, text, edited, instruction }));
  }

  return (
    <>
      {need.draft && <NeedDraft draft={need.draft} value={text} onChange={setText} disabled={Boolean(running)} />}
      {error && <Alert>{error}</Alert>}
      {/* Pinned to the bottom, so cards side by side line their buttons up. */}
      <div className="mt-auto pt-1">
        <NeedActions actions={need.actions} running={running} onRun={(action, instruction) => void onRun(action, instruction)} />
      </div>
    </>
  );
}

/** The older kinds: each button writes one sentence for the agent. */
function AgentActions({ need, onAct }: { need: BriefingNeed; onAct: (instruction: string) => void }) {
  return (
    <div className="mt-auto flex flex-wrap gap-2 pt-1">
      {canDraft(need) && (
        <Button size="sm" onClick={() => onAct(draftInstruction(need))}>
          Draft a reply
        </Button>
      )}
      {canChange(need) ? (
        <>
          <Button variant="secondary" size="sm" onClick={() => onAct(handledInstruction(need))}>
            Handled
          </Button>
          <Button variant="secondary" size="sm" onClick={() => onAct(notTodayInstruction(need))}>
            Not today
          </Button>
        </>
      ) : (
        <Button variant="secondary" size="sm" onClick={() => onAct(askInstruction(need))}>
          Ask about this
        </Button>
      )}
    </div>
  );
}
