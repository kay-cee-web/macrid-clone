import { CheckCheck } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";
import type { BriefingNeed } from "@/types/briefing";
import { BriefingSection } from "./BriefingSection";
import { NeedCard } from "./NeedCard";

/**
 * The loud section, and the only one. Capped at six by the backend, ranked by
 * what goes wrong if it is left today rather than by what happened most
 * recently.
 *
 * Empty is a success, not a gap: an assistant that finds four urgent things
 * every morning is justifying itself rather than reading the data, so this says
 * so plainly instead of apologising for having nothing.
 */
const draftKey = (need: BriefingNeed) =>
  need.draft ? `${need.id}|${need.draft.subject}|${need.draft.body}` : need.id;

export function BriefingNeeds({
  needs,
  more,
  onAct,
  onDone,
}: {
  needs: BriefingNeed[];
  more: number;
  onAct: (instruction: string) => void;
  /** After a card's own button ran: gather again. */
  onDone: () => void;
}) {
  if (!needs.length) {
    return (
      <BriefingSection title="Needs you" aside="all clear">
        <EmptyState
          icon={<CheckCheck />}
          title="Nothing waiting"
          description="Everything that needed a decision has one. You'll hear from me when that changes."
        />
      </BriefingSection>
    );
  }

  return (
    <BriefingSection title="Needs you" aside={needs.length === 1 ? "1 thing" : `${needs.length} things`}>
      {/* Cards, not full-width rows: on a wide screen a lone row stretches into a banner. */}
      <div className="grid gap-3 md:grid-cols-2 2xl:grid-cols-3">
        {needs.map((need) => (
          // A new draft (after Rewrite) is a new card, so edits to the old one don't linger over it.
          <NeedCard key={draftKey(need)} need={need} onAct={onAct} onDone={onDone} />
        ))}
      </div>
      {more > 0 && (
        // Counted, never listed. A briefing with fourteen urgent items is a
        // list, and a list is what the user was already ignoring.
        <p className="text-xs text-muted">
          {more} more ranked below these. They&apos;re waiting in Records.
        </p>
      )}
    </BriefingSection>
  );
}
