"use client";

import Link from "next/link";
import { CircleCheck } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import type { HomeBriefing } from "@/hooks/useHomeBriefing";
import { useReviewQueue } from "@/hooks/useReviewQueue";
import { reviewable, reviewActions } from "@/lib/home/review";
import { HomePanel } from "./HomePanel";
import { ReviewCard } from "./ReviewCard";
import { ReviewControls } from "./ReviewControls";

const NO_NEEDS: never[] = [];

/**
 * "Waiting for you": Briefing's items that can be decided right here (a reply
 * to approve, an inbox draft, a fix), one card at a time with Approve / Edit /
 * Reject and the A, E, R keys. Anything that needs the full card stays on
 * Briefing, and the link under the stack says how many.
 */
export function WaitingForYou({ briefing }: { briefing: HomeBriefing }) {
  const needs = briefing.data?.needs ?? NO_NEEDS;
  const review = useReviewQueue(needs, briefing.regather);
  // What only the full Briefing card can do, plus what ranked below its cap.
  const others = needs.length - reviewable(needs).length + (briefing.data?.needsMore ?? 0);
  const { approve, reject } = review.top ? reviewActions(review.top) : { approve: null, reject: null };

  return (
    <HomePanel
      title="Waiting for you"
      count={briefing.data ? review.queue.length : null}
      description="Nothing goes to a customer until you approve it. Go through them with the keyboard."
      footer={
        <Link href="/briefing" className="text-sm font-medium text-accent hover:underline">
          {others > 0 ? `${others.toLocaleString()} more on Briefing` : "Open Briefing"}
        </Link>
      }
    >
      {briefing.status === "error" && !briefing.data ? (
        <div className="grid justify-items-start gap-3">
          <Alert>{briefing.error}</Alert>
          <Button variant="secondary" size="sm" onClick={briefing.reload}>
            Try again
          </Button>
        </div>
      ) : !briefing.data ? (
        <Skeleton className="h-56 w-full rounded-2xl" />
      ) : review.top ? (
        <div className="grid gap-3 overflow-x-clip">
          <ReviewCard
            key={review.top.id}
            need={review.top}
            behind={review.queue.length - 1}
            text={review.text}
            onText={review.setText}
            editing={review.editing}
            leaving={review.leaving}
            busy={Boolean(review.running)}
            error={review.error}
          />
          <ReviewControls
            approve={approve}
            reject={reject}
            canEdit={Boolean(review.top.draft)}
            editing={review.editing}
            running={review.running}
            onApprove={review.approve}
            onEdit={review.toggleEdit}
            onReject={review.reject}
          />
        </div>
      ) : (
        <div className="grid justify-items-center gap-1.5 px-4 py-10 text-center text-sm text-muted">
          <CircleCheck aria-hidden className="mb-1 size-10 text-good" strokeWidth={1.6} />
          <p className="text-base font-semibold text-ink">All caught up</p>
          <p>Your agents keep working. New items show up here.</p>
        </div>
      )}
    </HomePanel>
  );
}
