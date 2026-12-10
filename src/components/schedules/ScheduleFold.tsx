"use client";

import { useState } from "react";
import { ChevronRight } from "lucide-react";
import type { Schedule } from "@/types/schedule";
import { FlowPlan } from "./FlowPlan";
import { FlowRuns } from "./FlowRuns";

/**
 * "Steps and history" (handoff v2). An automation shows its prompt as "What it
 * does" and its schedule, read-only — changes happen in chat. A flow shows its
 * plan and steps, Test, and its recent runs. Nothing is read until it opens.
 */
export function ScheduleFold({ row }: { row: Schedule }) {
  const [open, setOpen] = useState(false);

  return (
    <details className="group border-t border-line" onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary className="flex list-none items-center gap-2 px-4 py-2.5 text-sm text-muted transition-colors hover:text-ink [&::-webkit-details-marker]:hidden">
        <ChevronRight aria-hidden className="size-4 transition-transform group-open:rotate-90" />
        Steps and history
      </summary>
      {open && (
        <div className="grid gap-5 px-4 pb-4 sm:pl-10">
          {row.kind === "flow" ? (
            <>
              <FlowPlan automationId={row.id} />
              <section className="grid gap-1.5">
                <h4 className="text-xs font-medium text-muted">Recent runs</h4>
                <FlowRuns automationId={row.id} />
              </section>
            </>
          ) : (
            <>
              <section className="grid gap-1.5">
                <h4 className="text-xs font-medium text-muted">What it does</h4>
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink">{row.prompt || row.description || "—"}</p>
              </section>
              <section className="grid gap-1.5">
                <h4 className="text-xs font-medium text-muted">When</h4>
                <p className="text-sm text-ink">{row.when || "—"}</p>
              </section>
            </>
          )}
        </div>
      )}
    </details>
  );
}
