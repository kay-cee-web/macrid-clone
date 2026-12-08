"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { sequenceHref } from "@/data/campaigns";
import { extractApiError } from "@/lib/api/errors";
import { draftSequence } from "@/services/sequences";

const STEP_COUNTS = ["", "2", "3", "4", "5"];

/**
 * "Write it for me": a goal in, a saved draft sequence out, opened in the
 * builder. One AI call of up to a minute — the button stays disabled and a
 * failure is never retried on its own.
 */
export function WriteSequenceModal({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [goal, setGoal] = useState("");
  const [steps, setSteps] = useState("");
  const [working, setWorking] = useState(false);
  const [problem, setProblem] = useState("");

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!goal.trim()) return setProblem("Say what the sequence is for.");
    setWorking(true);
    setProblem("");
    try {
      const sequence = await draftSequence(goal.trim(), steps ? Number(steps) : undefined);
      console.log("✅ Sequence drafted", { id: sequence.id, steps: sequence.steps.length });
      toast.success("Written. Check it, then switch it on.");
      router.push(sequenceHref(sequence.id));
    } catch (err) {
      const message = extractApiError(err, "Could not write the sequence");
      setProblem(message);
      toast.error(message);
      setWorking(false);
    }
  }

  return (
    <Modal open onClose={working ? () => undefined : onClose} title="Write it for me" description="Saved as a draft. Nothing sends until you switch it on.">
      <form onSubmit={onSubmit} className="grid gap-4" noValidate>
        {problem && <Alert>{problem}</Alert>}
        <Field id="sequence-goal" label="What's it for?">
          <Textarea id="sequence-goal" rows={4} value={goal} onChange={(e) => setGoal(e.target.value)} disabled={working}
            placeholder="Follow up on quotes we sent. Friendly, short, and offer a call by the third email." />
        </Field>
        <Field id="sequence-steps" label="Emails">
          <Select id="sequence-steps" value={steps} disabled={working} onChange={(e) => setSteps(e.target.value)}>
            {STEP_COUNTS.map((count) => <option key={count} value={count}>{count ? `${count} emails` : "Let it decide"}</option>)}
          </Select>
        </Field>
        <div className="flex justify-end gap-2 pt-1">
          <Button variant="ghost" onClick={onClose} disabled={working}>Cancel</Button>
          <Button type="submit" loading={working} icon={<Sparkles className="size-4" />}>{working ? "Writing… up to a minute" : "Write it"}</Button>
        </div>
      </form>
    </Modal>
  );
}
