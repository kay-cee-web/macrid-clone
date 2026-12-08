import { ChevronRight } from "lucide-react";
import { Pill } from "@/components/ui/Pill";
import { captureStatus, scoreLabel } from "@/data/campaigns";
import { timeAgo } from "@/lib/format";
import type { Capture } from "@/types/capture";

/** One submission: who, how warm and why, then — opened — every answer they gave. */
export function CaptureRow({ capture, sourceName }: { capture: Capture; sourceName?: string }) {
  const score = capture.score ? scoreLabel(capture.score) : null;
  const status = captureStatus(capture.status);
  const who = [capture.email, capture.company].filter(Boolean).join(" · ");

  return (
    <li>
      <details className="group">
        <summary className="flex list-none flex-wrap items-center gap-x-4 gap-y-1.5 px-4 py-3 transition-colors hover:bg-raised/60 [&::-webkit-details-marker]:hidden">
          <ChevronRight aria-hidden className="size-4 shrink-0 text-faint transition-transform group-open:rotate-90" />
          <div className="grid min-w-0 flex-1 basis-48 gap-0.5">
            <span className="truncate text-sm font-medium text-ink">{capture.name || capture.email || "Unnamed"}</span>
            {who && <span className="truncate text-xs text-muted">{who}</span>}
          </div>
          <div className="flex min-w-0 flex-1 basis-64 items-center gap-2">
            {score && <Pill tone={score.tone}>{score.label}</Pill>}
            {capture.scoreReason && <span className="truncate text-xs text-muted">{capture.scoreReason}</span>}
          </div>
          <span className="flex items-center gap-2">
            {sourceName && <span className="hidden text-xs text-faint lg:inline">{sourceName}</span>}
            <Pill tone={status.tone} dot>
              {status.label}
            </Pill>
            <span className="font-mono text-xs tabular-nums text-faint">{timeAgo(capture.createdAt)}</span>
          </span>
        </summary>

        <div className="grid gap-3 px-4 pb-4 sm:pl-12">
          {capture.problems.length > 0 && <p className="text-xs text-bad">{capture.problems.join(" · ")}</p>}
          {capture.fields.length ? (
            <dl className="grid gap-x-6 gap-y-2 rounded-xl bg-raised/60 p-3 text-sm sm:grid-cols-[minmax(0,14rem)_minmax(0,1fr)]">
              {capture.fields.map(([question, answer]) => (
                <div key={question} className="contents">
                  <dt className="text-muted">{question}</dt>
                  <dd className="whitespace-pre-wrap break-words text-ink">{answer || "—"}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="text-sm text-muted">{capture.message || "No answers were sent."}</p>
          )}
        </div>
      </details>
    </li>
  );
}
