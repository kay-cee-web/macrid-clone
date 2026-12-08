"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CircleAlert, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { buttonStyles } from "@/components/ui/button-styles";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { AUTOMATIONS_HREF, automationHref, canReplay, isRunLive, runHref } from "@/data/autopilot";
import { useAsync } from "@/hooks/useAsync";
import { usePolling } from "@/hooks/usePolling";
import { extractApiError } from "@/lib/api/errors";
import { fetchRun, replayRun } from "@/services/automationRuns";
import { RunStepRow } from "../RunStepRow";
import { RunSummary } from "./RunSummary";

const LIVE_POLL_MS = 3_000;

/** One run (handoff 2026-12-07): read again every 3 seconds while it's queued or running; Replay once it's settled. */
export function RunDetailView({ runId }: { runId: string }) {
  const router = useRouter();
  const detail = useAsync(() => fetchRun(runId), [runId], "Could not open that run");
  const [replaying, setReplaying] = useState(false);
  const run = detail.data?.run;
  usePolling(detail.reload, LIVE_POLL_MS, Boolean(run && isRunLive(run.status)));

  async function replay() {
    setReplaying(true);
    try {
      const result = await replayRun(runId);
      console.log("🔁 Run replayed", { runId, next: result.runId });
      toast.success(result.message);
      if (result.runId && result.runId !== runId) router.push(runHref(result.runId));
      else detail.reload();
    } catch (err) {
      toast.error(extractApiError(err, "Could not replay the run"));
    } finally {
      setReplaying(false);
    }
  }

  const back = (
    <Link href={run?.automationId ? automationHref(run.automationId) : AUTOMATIONS_HREF}
      className={buttonStyles({ variant: "ghost", size: "sm", className: "-ml-2 w-fit gap-1.5" })}>
      <ArrowLeft className="size-4" aria-hidden />
      Automation
    </Link>
  );
  const titles = new Map((detail.data?.graph ?? []).map((step) => [step.key, step]));

  return (
    <div className="mx-auto grid w-full max-w-4xl content-start gap-6 px-4 pb-16 pt-6 sm:px-6">
      {back}
      {!detail.data ? (
        detail.status === "error" ? (
          <EmptyState tone="bad" icon={<CircleAlert />} title="Couldn't open that run" description={detail.error} />
        ) : (
          <><Skeleton className="h-10 w-1/2" /><Skeleton className="h-64 rounded-[14px]" /></>
        )
      ) : (
        <>
          <header className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="font-sans text-2xl font-normal tracking-normal text-ink">Run {run?.id}</h1>
            {run && canReplay(run.status) && (
              <Button variant="secondary" size="sm" loading={replaying} icon={<RotateCcw className="size-3.5" />} onClick={() => void replay()}>
                Replay
              </Button>
            )}
          </header>
          {run && <RunSummary run={run} />}
          <section className="grid gap-2">
            <h2 className="text-sm font-medium text-ink">Steps</h2>
            {detail.data.steps.length ? (
              <ul className="divide-y divide-line overflow-hidden rounded-[14px] border border-line bg-surface">
                {detail.data.steps.map((ran) => <RunStepRow key={ran.id} ran={ran} step={titles.get(ran.stepKey)} />)}
              </ul>
            ) : (
              <p className="text-sm text-muted">No steps have run yet.</p>
            )}
          </section>
        </>
      )}
    </div>
  );
}
