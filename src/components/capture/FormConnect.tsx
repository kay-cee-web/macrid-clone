"use client";

import { useState } from "react";
import { FlaskConical } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { CopyField } from "@/components/ui/CopyField";
import { Skeleton } from "@/components/ui/Skeleton";
import { useAsync } from "@/hooks/useAsync";
import { extractApiError } from "@/lib/api/errors";
import { fetchCaptureSetup, testCaptureSource } from "@/services/captureSources";

type FormConnectProps = {
  sourceId: string;
  /** A test went through; the captured list should read again. */
  onTested: () => void;
};

/**
 * Where submissions go: the form's secret link, the steps for its kind and —
 * for Google Forms — the Apps Script to paste. Send a test pushes one made-up
 * submission through the whole flow.
 */
export function FormConnect({ sourceId, onTested }: FormConnectProps) {
  const setup = useAsync(() => fetchCaptureSetup(sourceId), [sourceId], "Could not load the form's setup");
  const [testing, setTesting] = useState(false);

  async function test() {
    setTesting(true);
    try {
      toast.success(await testCaptureSource(sourceId));
      console.log("📡 Form test sent", { sourceId });
      onTested();
    } catch (err) {
      toast.error(extractApiError(err, "Could not send a test"));
    } finally {
      setTesting(false);
    }
  }

  if (setup.status === "error") return <p className="text-sm text-bad">{setup.error}</p>;
  if (!setup.data) return <Skeleton className="h-40 rounded-[14px]" />;
  const { captureUrl, steps, script } = setup.data;

  return (
    <div className="grid gap-4 rounded-[14px] border border-line bg-surface p-4 sm:p-5">
      <CopyField label="Form link" value={captureUrl} />
      {steps.length > 0 && (
        <ol className="grid list-decimal gap-1.5 pl-5 text-sm text-muted marker:font-mono marker:text-xs marker:text-faint">
          {steps.map((step) => <li key={step}>{step}</li>)}
        </ol>
      )}
      {script && <CopyField label="Script" value={script} variant="block" />}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        <span className="text-xs text-muted">The link is secret: anyone who has it can add customers.</span>
        <Button variant="secondary" size="sm" loading={testing} icon={<FlaskConical className="size-4" />} onClick={() => void test()}>
          Send a test
        </Button>
      </div>
    </div>
  );
}
