"use client";

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Pill } from "@/components/ui/Pill";
import { Skeleton } from "@/components/ui/Skeleton";
import { canReplay, runStatus } from "@/data/autopilot";
import { useAsync } from "@/hooks/useAsync";
import { extractApiError } from "@/lib/api/errors";
import { cn } from "@/lib/cn";
import { formatDateTime } from "@/lib/format";
import { fetchRun, fetchRuns, replayRun } from "@/services/automationRuns";
import { RunSteps } from "./RunSteps";

/**
 * A flow's recent runs (`GET /automations/{id}/runs`, tests left out): status,
 * started, finished. Opening one reads `GET /automation-runs/{runId}` with its
 * steps; Replay runs it again from the same trigger.
 */
export function FlowRuns({ automationId }: { automationId: string }) {
  const runs = useAsync(() => fetchRuns(automationId), [automationId], "Could not load the runs");
  const [openId, setOpenId] = useState<string | null>(null);
  const open = useAsync(() => (openId ? fetchRun(openId) : Promise.resolve(null)), [openId], "Could not open that run");
  const [replaying, setReplaying] = useState(false);

  async function replay(runId: string) {
    setReplaying(true);
    console.log("📡 Run replay:", runId);
    try {
      const { message } = await replayRun(runId);
      toast.success(message);
      runs.reload();
    } catch (err) {
      console.error("❌ Run replay failed:", runId, err);
      toast.error(extractApiError(err, "Could not replay the run"));
    } finally {
      setReplaying(false);
    }
  }

  // The last read stays while the next one loads, so match it to the run that's open.
  const shown = openId && open.data?.run.id === openId ? open.data : null;

  if (runs.status === "loading") return <Skeleton className="h-16" />;
  if (!runs.data) return <p className="text-sm text-bad">{runs.error}</p>;
  if (!runs.data.items.length) return <p className="text-sm text-muted">It hasn&apos;t run yet.</p>;

  return (
    <div className="grid gap-3">
      <ul className="divide-y divide-line overflow-hidden rounded-[10px] border border-line">
        {runs.data.items.map((run) => {
          const status = runStatus(run.status);
          return (
            <li key={run.id}>
              <button
                type="button"
                aria-expanded={openId === run.id}
                onClick={() => setOpenId(openId === run.id ? null : run.id)}
                className={cn("flex w-full flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2 text-left text-sm hover:bg-raised/60", openId === run.id && "bg-raised/60")}
              >
                <Pill tone={status.tone} dot>{status.label}</Pill>
                <span className="font-mono text-xs text-muted">
                  {formatDateTime(run.startedAt || run.createdAt) || "Not started"}
                  {run.finishedAt && ` → ${formatDateTime(run.finishedAt)}`}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {openId && !shown && (open.status === "error" ? <p className="text-sm text-bad">{open.error}</p> : <Skeleton className="h-24" />)}
      {shown && (
        <div className="grid gap-2">
          <RunSteps detail={shown} />
          {canReplay(shown.run.status) && (
            <Button variant="secondary" size="sm" className="w-fit" icon={<RotateCcw className="size-3.5" />} loading={replaying} onClick={() => void replay(shown.run.id)}>
              Replay
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
