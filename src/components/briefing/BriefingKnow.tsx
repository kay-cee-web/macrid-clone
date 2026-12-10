"use client";

import { useBriefingAction } from "@/hooks/useBriefingAction";
import { cn } from "@/lib/cn";
import type { BriefingKnow as KnowItem, BriefingTone } from "@/types/briefing";
import { BriefingSection } from "./BriefingSection";
import { NeedActions } from "./NeedActions";

/**
 * Worth knowing: things that are true but need nothing done about them today.
 *
 * The quietest section by design — no card, no border, just a dot and a line.
 * It is the first thing a reader should be able to skip, which is what makes
 * the section above it mean something. A suggestion (handoff v2) adds two small
 * buttons under its line: Automate it — slow, it builds the automation on the
 * user's agent, which confirms the plan in chat — and Not useful.
 */
const DOTS: Record<BriefingTone, string> = {
  neutral: "bg-muted",
  warn: "bg-warn",
  good: "bg-good",
};

function KnowLine({ item, onDone }: { item: KnowItem; onDone: () => void }) {
  const { running, run } = useBriefingAction(onDone);
  return (
    <li className="flex items-start gap-2.5">
      <span aria-hidden className={cn("mt-2 size-1.5 shrink-0 rounded-full", DOTS[item.tone])} />
      <div className="grid min-w-0 gap-2">
        <p className="text-sm leading-relaxed text-muted">{item.text}</p>
        {item.actions.length > 0 && (
          <NeedActions
            actions={item.actions}
            running={running}
            onRun={(action, instruction) => void run({ action, kind: item.kind, ref: item.ref, instruction })}
          />
        )}
      </div>
    </li>
  );
}

export function BriefingKnow({ know, onDone }: { know: KnowItem[]; onDone: () => void }) {
  if (!know.length) return null;

  return (
    <BriefingSection title="Worth knowing" aside="no action needed">
      <ul className="grid gap-2.5">
        {know.map((item, index) => (
          <KnowLine key={`${index}:${item.kind}:${item.ref}:${item.text.slice(0, 32)}`} item={item} onDone={onDone} />
        ))}
      </ul>
    </BriefingSection>
  );
}
