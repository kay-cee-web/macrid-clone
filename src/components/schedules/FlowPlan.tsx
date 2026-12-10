"use client";

import { useState } from "react";
import { FlaskConical } from "lucide-react";
import { toast } from "sonner";
import { TemplateText } from "@/components/autopilot/flow/TemplateText";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { useAsync } from "@/hooks/useAsync";
import { extractApiError } from "@/lib/api/errors";
import { stepWords } from "@/lib/autopilot/words";
import { fetchAutomation, testAutomation } from "@/services/autopilot";
import type { RunDetail } from "@/types/autopilot";
import { RunSteps } from "./RunSteps";

/**
 * A flow's plan (`GET /automations/{id}` → `summary[]` and `steps[]`) as two
 * plain numbered lists — handoff v2 wants no flow chart — and Test, a free dry
 * run on sample data that sends nothing.
 */
export function FlowPlan({ automationId }: { automationId: string }) {
  const detail = useAsync(() => fetchAutomation(automationId), [automationId], "Could not load the steps");
  const [testing, setTesting] = useState(false);
  const [test, setTest] = useState<RunDetail | null>(null);

  async function runTest() {
    setTesting(true);
    console.log("📡 Flow test:", automationId);
    try {
      const result = await testAutomation(automationId);
      console.log("✅ Flow test done:", automationId, result.run.status);
      setTest(result);
    } catch (err) {
      console.error("❌ Flow test failed:", automationId, err);
      toast.error(extractApiError(err, "Could not test it"));
    } finally {
      setTesting(false);
    }
  }

  if (detail.status === "loading") return <Skeleton className="h-24" />;
  if (!detail.data) {
    return (
      <p className="flex flex-wrap items-center gap-2 text-sm text-bad">
        {detail.error}
        <Button variant="ghost" size="sm" onClick={detail.reload}>
          Try again
        </Button>
      </p>
    );
  }

  const { summary, steps } = detail.data.automation;
  return (
    <div className="grid gap-4">
      {summary.length > 0 && (
        <section className="grid gap-1.5">
          <h4 className="text-xs font-medium text-muted">The plan</h4>
          <ol className="grid list-decimal gap-1 pl-5 text-sm text-ink">
            {summary.map((line, index) => (
              <li key={`${index}:${line}`}>{line}</li>
            ))}
          </ol>
        </section>
      )}
      {steps.length > 0 && (
        <section className="grid gap-1.5">
          <h4 className="text-xs font-medium text-muted">Steps</h4>
          <ol className="grid list-decimal gap-1 pl-5 text-sm text-ink">
            {steps.map((step) => (
              <li key={step.key}>
                <TemplateText text={step.title || stepWords(step)} />
              </li>
            ))}
          </ol>
        </section>
      )}
      <div className="grid gap-3">
        <Button variant="secondary" size="sm" className="w-fit" icon={<FlaskConical className="size-3.5" />} loading={testing} onClick={() => void runTest()}>
          Test
        </Button>
        {test && <RunSteps detail={test} caption="A test on sample data. Nothing was sent." />}
      </div>
    </div>
  );
}
