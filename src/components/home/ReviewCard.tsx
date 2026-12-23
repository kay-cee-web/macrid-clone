import { NeedDraft } from "@/components/briefing/NeedDraft";
import { Alert } from "@/components/ui/Alert";
import { Pill } from "@/components/ui/Pill";
import type { DraftText } from "@/hooks/useBriefingAction";
import type { ReviewMove } from "@/hooks/useReviewQueue";
import { cn } from "@/lib/cn";
import type { BriefingNeed } from "@/types/briefing";

type ReviewCardProps = {
  need: BriefingNeed;
  /** How many wait behind it (up to two peek out under the card). */
  behind: number;
  text: DraftText;
  onText: (text: DraftText) => void;
  editing: boolean;
  leaving: ReviewMove | null;
  busy: boolean;
  error: string | null;
};

/** Where the card flies on a move: approved off to the right, rejected off to the left. */
const OUT: Record<ReviewMove, string> = {
  approve: "translate-x-[110%] rotate-6 opacity-0",
  reject: "-translate-x-[110%] -rotate-6 opacity-0",
};

/**
 * The top item of the review stack, with the next ones peeking out beneath it.
 * Shows where it came from and why it's waiting (never dropped, like Briefing's
 * card), the title and the email itself: a preview, or the editor while editing.
 */
export function ReviewCard({ need, behind, text, onText, editing, leaving, busy, error }: ReviewCardProps) {
  return (
    <div className="relative pb-6">
      {/* Decoration only: the cards waiting behind this one. */}
      {behind > 1 && <div aria-hidden className="absolute inset-x-6 bottom-0 top-6 rounded-2xl border border-line bg-surface opacity-40" />}
      {behind > 0 && <div aria-hidden className="absolute inset-x-3 bottom-3 top-3 rounded-2xl border border-line bg-surface opacity-70" />}

      <article
        aria-label={need.title}
        className={cn(
          "relative grid gap-3 rounded-2xl border border-line bg-surface p-4 shadow-float transition-[transform,opacity] duration-300 ease-out",
          leaving && OUT[leaving],
        )}
      >
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          {need.source && <Pill tone="accent">{need.source}</Pill>}
          {need.why && <span className="text-xs text-muted">{need.why}</span>}
        </div>

        <h4 className="text-[15px] font-semibold leading-snug tracking-tight text-ink">{need.title}</h4>

        {need.draft && editing ? (
          <NeedDraft draft={need.draft} value={text} onChange={onText} disabled={busy} />
        ) : need.draft ? (
          <div className="grid gap-1 rounded-xl bg-raised/60 px-3 py-2.5 text-sm">
            {need.draft.to && <p className="truncate text-xs text-muted">To {need.draft.to}</p>}
            {text.subject && <p className="font-medium text-ink">{text.subject}</p>}
            <p className="line-clamp-4 whitespace-pre-line text-muted">{text.body}</p>
          </div>
        ) : (
          need.body && <p className="line-clamp-4 text-sm text-muted">{need.body}</p>
        )}

        {error && <Alert>{error}</Alert>}
      </article>
    </div>
  );
}
