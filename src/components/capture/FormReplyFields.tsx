"use client";

import { SenderPicker } from "@/components/campaigns/SenderPicker";
import { Field } from "@/components/ui/Field";
import { SwitchField } from "@/components/ui/SwitchField";
import { Textarea } from "@/components/ui/Textarea";
import type { CaptureFormValues } from "@/lib/campaigns/captureForm";
import type { CampaignSender, SenderValue } from "@/types/campaigns";

type FormReplyFieldsProps = {
  values: CaptureFormValues;
  sender: SenderValue;
  senders: CampaignSender[] | null;
  set: <K extends keyof CaptureFormValues>(key: K, value: CaptureFormValues[K]) => void;
};

/** The personal first reply each new customer gets, and who it comes from. */
export function FormReplyFields({ values, sender, senders, set }: FormReplyFieldsProps) {
  return (
    <>
      <SwitchField
        id="form-reply"
        label="Reply to each one"
        hint="A personal first reply, drafted within a minute."
        checked={values.replyEnabled}
        onChange={(on) => set("replyEnabled", on)}
      />
      {values.replyEnabled && (
        <>
          <Field id="form-reply-instructions" label="Reply instructions">
            <Textarea
              id="form-reply-instructions"
              rows={3}
              value={values.replyInstructions}
              onChange={(e) => set("replyInstructions", e.target.value)}
              placeholder="Thank them, answer their question, offer a 15-minute call."
            />
          </Field>
          <SwitchField
            id="form-approval"
            label="Approve each reply first"
            hint="Replies wait on Replies until you approve them."
            checked={values.approvalRequired}
            onChange={(on) => set("approvalRequired", on)}
          />
        </>
      )}
      <SenderPicker id="form-sender" value={sender} senders={senders} onChange={(next) => set("sender", next)} />
    </>
  );
}
