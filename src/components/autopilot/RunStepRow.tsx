import { ChevronRight } from "lucide-react";
import { Pill } from "@/components/ui/Pill";
import { runStepStatus, stepIcon } from "@/data/autopilot";
import { stepWords, toolWords } from "@/lib/autopilot/words";
import type { AutomationStep, RunStep } from "@/types/autopilot";
import { TemplateText } from "./flow/TemplateText";
import { KeyValueRows } from "./KeyValueRows";

/** One step as it ran: title or tool, status, time and tries; opened, its input, output and error. */
export function RunStepRow({ ran, step }: { ran: RunStep; step?: AutomationStep }) {
  const status = runStepStatus(ran.status);
  const Icon = stepIcon(ran.type, ran.tool);
  const title = step ? step.title || stepWords(step) : ran.tool ? toolWords(ran.tool) : ran.stepKey;

  return (
    <li>
      <details className="group">
        <summary className="flex list-none flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3 transition-colors hover:bg-raised/60 [&::-webkit-details-marker]:hidden">
          <ChevronRight aria-hidden className="size-4 shrink-0 text-faint transition-transform group-open:rotate-90" />
          <Icon aria-hidden className="size-4 shrink-0 text-muted" />
          <span className="min-w-0 flex-1 basis-48 truncate text-sm text-ink">
            <TemplateText text={title} />
          </span>
          <Pill tone={status.tone} dot>{status.label}</Pill>
          <span className="w-28 text-right font-mono text-xs tabular-nums text-faint">
            {ran.ms.toLocaleString()} ms{ran.attempts > 1 ? ` · ${ran.attempts} tries` : ""}
          </span>
        </summary>
        <div className="grid gap-4 px-4 pb-4 sm:pl-12">
          {ran.error && (
            <p className="text-sm text-bad">
              {ran.error}
              {ran.errorClass && <span className="ml-2 font-mono text-xs text-faint">{ran.errorClass}</span>}
            </p>
          )}
          <section className="grid gap-1.5">
            <h4 className="text-xs font-medium text-muted">Input</h4>
            <KeyValueRows value={ran.input} />
          </section>
          <section className="grid gap-1.5">
            <h4 className="text-xs font-medium text-muted">Output</h4>
            <KeyValueRows value={ran.output} />
          </section>
        </div>
      </details>
    </li>
  );
}
