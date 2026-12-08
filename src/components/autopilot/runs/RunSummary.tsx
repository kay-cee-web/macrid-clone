import Link from "next/link";
import { Pill } from "@/components/ui/Pill";
import { Spinner } from "@/components/ui/Spinner";
import { StatGrid } from "@/components/ui/StatGrid";
import { FIXES_HREF, isRunLive, runStatus } from "@/data/autopilot";
import { formatDateTime } from "@/lib/format";
import type { Run } from "@/types/autopilot";

/** Status, when it ran, and what it was worth: minutes saved, money (US$) and tokens. */
export function RunSummary({ run }: { run: Run }) {
  const status = runStatus(run.status);
  const live = isRunLive(run.status);

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
        <Pill tone={status.tone} dot={!live}>
          {live && <Spinner className="size-3" />}
          {status.label}
        </Pill>
        {run.isTest && <Pill>Test</Pill>}
        {run.status === "waiting" && run.resumeAt && <span>until {formatDateTime(run.resumeAt)}</span>}
        {run.status === "waiting_fix" && (
          <Link href={FIXES_HREF} className="font-medium text-warn hover:underline">See the fix it needs</Link>
        )}
        <span className="font-mono text-xs text-faint">
          {formatDateTime(run.startedAt) || "Not started"}
          {run.finishedAt && ` → ${formatDateTime(run.finishedAt)}`}
          {run.automationVersion > 0 && ` · v${run.automationVersion}`}
        </span>
      </div>
      {run.error && <p className="text-sm text-bad">{run.error}</p>}
      <StatGrid
        stats={[
          { label: "Steps done", value: run.stepsDone.toLocaleString() },
          { label: "Minutes saved", value: run.minutesSaved.toLocaleString() },
          { label: "Money collected", value: `US$${run.valueUsd.toFixed(2)}` },
          { label: "Tokens", value: run.tokensCharged.toLocaleString() },
        ]}
      />
    </div>
  );
}
