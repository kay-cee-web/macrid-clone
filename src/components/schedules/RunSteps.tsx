import { RunStepRow } from "@/components/autopilot/RunStepRow";
import { RunSummary } from "@/components/autopilot/runs/RunSummary";
import type { RunDetail } from "@/types/autopilot";

/** One run: its summary, then each step as it ran (a retried step appears twice), opened for input and output. */
export function RunSteps({ detail, caption }: { detail: RunDetail; caption?: string }) {
  const byKey = new Map(detail.graph.map((step) => [step.key, step]));
  return (
    <div className="grid gap-3 rounded-[10px] border border-line bg-raised/30 p-3">
      {caption && <p className="text-xs text-muted">{caption}</p>}
      <RunSummary run={detail.run} />
      {detail.steps.length > 0 ? (
        <ul className="divide-y divide-line overflow-hidden rounded-[10px] border border-line bg-surface">
          {detail.steps.map((ran, index) => (
            <RunStepRow key={`${ran.id || ran.stepKey}:${index}`} ran={ran} step={byKey.get(ran.stepKey)} />
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted">No steps ran.</p>
      )}
    </div>
  );
}
