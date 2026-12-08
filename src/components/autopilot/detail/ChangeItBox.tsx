"use client";

import { useState, type FormEvent } from "react";
import { Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { extractApiError } from "@/lib/api/errors";
import { reviseAutomation } from "@/services/autopilot";

/**
 * "Change it": one instruction, a new version, the chart redrawn. 5–20
 * seconds and 10 tokens, so it's disabled while it runs and never retried on
 * its own. Questions it asks back show above the box.
 */
export function ChangeItBox({ automationId, onChanged }: { automationId: string; onChanged: () => void }) {
  const [message, setMessage] = useState("");
  const [working, setWorking] = useState(false);
  const [questions, setQuestions] = useState<string[]>([]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (message.trim().length < 3) return;
    setWorking(true);
    try {
      const result = await reviseAutomation(automationId, message.trim());
      console.log("✅ Automation changed", { id: automationId, version: result.automation?.version });
      setQuestions(result.questions);
      if (result.automation) {
        setMessage("");
        toast.success(`Changed. Now version ${result.automation.version}.`);
        onChanged();
      }
    } catch (err) {
      toast.error(extractApiError(err, "Could not change the automation"));
    } finally {
      setWorking(false);
    }
  }

  return (
    <div className="grid gap-2">
      {questions.length > 0 && <Alert tone="warn">{questions.join(" ")}</Alert>}
      <form onSubmit={onSubmit} className="flex flex-wrap items-center gap-2">
        <label htmlFor="change-automation" className="sr-only">What should change?</label>
        <Input id="change-automation" value={message} onChange={(e) => setMessage(e.target.value)} disabled={working}
          placeholder="Change it: also text them, wait 2 days instead…" className="h-10 min-w-0 flex-1 basis-72" />
        <Button type="submit" loading={working} disabled={message.trim().length < 3} icon={<Sparkles className="size-4" />}>
          {working ? "Changing…" : "Change it"}
        </Button>
      </form>
    </div>
  );
}
