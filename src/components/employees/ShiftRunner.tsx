"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Markdown } from "@/components/ui/Markdown";
import { extractApiError } from "@/lib/api/errors";
import { runShift } from "@/services/employees";
import type { ShiftResult } from "@/types/employee";

/**
 * Run shift now: 20–60 seconds of real work (and tokens), so the button stays
 * disabled throughout and a failure is never retried on its own. The report
 * shows here when it's done.
 */
export function ShiftRunner({ employeeId, name, onDone }: { employeeId: string; name: string; onDone: () => void }) {
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<ShiftResult | null>(null);

  async function run() {
    setRunning(true);
    try {
      const shift = await runShift(employeeId);
      console.log("✅ Shift finished", { employeeId, delivered: shift.delivered });
      setResult(shift);
      if (shift.message) toast.success(shift.message);
      onDone();
    } catch (err) {
      toast.error(extractApiError(err, "The shift didn't finish"));
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <Button loading={running} icon={<Play className="size-4" />} onClick={() => void run()}>
          {running ? `${name} is working… up to a minute` : "Run shift now"}
        </Button>
        {!running && <span className="text-xs text-faint">It does a full shift and sends you the report.</span>}
      </div>
      {result && (
        <section className="grid gap-2 rounded-[14px] border border-line bg-surface p-4">
          <h3 className="text-xs font-medium text-muted">
            Report{result.delivered ? " · sent to you" : " · not delivered"}
          </h3>
          {result.report ? <Markdown>{result.report}</Markdown> : <p className="text-sm text-muted">No report came back.</p>}
        </section>
      )}
    </div>
  );
}
