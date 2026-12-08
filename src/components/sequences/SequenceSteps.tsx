"use client";

import { Plus } from "lucide-react";
import { SenderPicker } from "@/components/campaigns/SenderPicker";
import { Button } from "@/components/ui/Button";
import { SwitchField } from "@/components/ui/SwitchField";
import { TextField } from "@/components/ui/TextField";
import type { SequenceForm } from "@/hooks/useSequenceForm";
import type { CampaignSender } from "@/types/campaigns";
import { StepEditor } from "./StepEditor";

type SequenceStepsProps = {
  form: SequenceForm;
  senders: CampaignSender[] | null;
};

/** The builder's body: name, sender and approval, then the steps top to bottom. */
export function SequenceSteps({ form, senders }: SequenceStepsProps) {
  const { draft, errors } = form;

  return (
    <div className="grid gap-6">
      <div className="grid gap-4 rounded-[14px] border border-line bg-surface p-4 sm:p-5">
        <TextField
          id="sequence-name"
          label="Name"
          value={draft.name}
          error={errors.name}
          onChange={(e) => form.set("name", e.target.value)}
          placeholder="Quote follow-up"
        />
        <div className="grid items-start gap-4 md:grid-cols-2">
          <SenderPicker id="sequence-sender" value={form.sender} senders={senders} onChange={(next) => form.set("sender", next)} />
          <SwitchField
            id="sequence-approval"
            label="Approve each email"
            hint="Every email waits on Replies until you OK it."
            checked={draft.requireApproval}
            onChange={(on) => form.set("requireApproval", on)}
            className="md:pt-6"
          />
        </div>
      </div>

      <ol className="grid gap-3">
        {draft.steps.map((step, index) => (
          <StepEditor
            key={step.uid}
            step={step}
            index={index}
            errors={errors}
            onChange={(changes) => form.setStep(index, changes)}
            onRemove={draft.steps.length > 1 ? () => form.removeStep(index) : undefined}
          />
        ))}
      </ol>
      <Button variant="secondary" icon={<Plus className="size-4" />} onClick={form.addStep} className="w-fit">
        Add step
      </Button>
    </div>
  );
}
