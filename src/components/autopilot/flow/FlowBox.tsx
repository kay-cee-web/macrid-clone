import type { LucideIcon } from "lucide-react";
import { Pill } from "@/components/ui/Pill";
import { runStepStatus } from "@/data/autopilot";
import { cn } from "@/lib/cn";
import type { StepStat } from "@/types/autopilot";
import { TemplateText } from "./TemplateText";

type FlowBoxProps = {
  Icon: LucideIcon;
  title: string;
  /** The step in words, under its title. */
  detail?: string;
  /** Detail page: runs, failed (red above 0), skipped; the last error on hover. */
  stat?: StepStat;
  /** Builder: how this step went in the test. */
  result?: string;
  tone?: "trigger" | "step";
};

/** One box in the flow chart. */
export function FlowBox({ Icon, title, detail, stat, result, tone = "step" }: FlowBoxProps) {
  const status = result ? runStepStatus(result) : null;

  return (
    <div
      title={stat?.lastError || undefined}
      className={cn(
        "grid w-64 gap-2 rounded-xl border bg-surface px-3 py-2.5 text-left",
        tone === "trigger" ? "border-accent/40" : "border-line",
      )}
    >
      <div className="flex items-start gap-2.5">
        <span
          className={cn(
            "grid size-7 shrink-0 place-items-center rounded-lg [&_svg]:size-3.5",
            tone === "trigger" ? "bg-accent-soft text-accent" : "bg-raised text-muted ring-1 ring-inset ring-line",
          )}
        >
          <Icon aria-hidden />
        </span>
        <div className="grid min-w-0 gap-0.5">
          <span className="line-clamp-2 text-sm font-medium text-ink">
            <TemplateText text={title} />
          </span>
          {detail && detail !== title && (
            <span className="line-clamp-2 text-xs text-muted">
              <TemplateText text={detail} />
            </span>
          )}
        </div>
      </div>
      {(stat || status) && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-faint">
          {stat && (
            <>
              <span>{stat.runs.toLocaleString()} runs</span>
              <span className={stat.failed > 0 ? "text-bad" : undefined}>{stat.failed.toLocaleString()} failed</span>
              <span>{stat.skipped.toLocaleString()} skipped</span>
            </>
          )}
          {status && <Pill tone={status.tone}>{status.label}</Pill>}
        </div>
      )}
    </div>
  );
}
