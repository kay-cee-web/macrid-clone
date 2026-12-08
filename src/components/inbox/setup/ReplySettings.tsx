"use client";

import { Field } from "@/components/ui/Field";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Textarea } from "@/components/ui/Textarea";
import { TextField } from "@/components/ui/TextField";
import { toneLabel } from "@/data/inbox";
import type { AssistantForm } from "@/lib/inbox/assistantForm";

type ReplySettingsProps = {
  form: AssistantForm;
  tones: string[];
  set: <K extends keyof AssistantForm>(key: K, value: AssistantForm[K]) => void;
};

/** What replies may say and how they sound. */
export function ReplySettings({ form, tones, set }: ReplySettingsProps) {
  return (
    <div className="grid gap-4 rounded-[14px] border border-line bg-surface p-4 sm:p-5">
      <Field id="assistant-about" label="About your business" hint="Prices, hours, policies: facts replies may use.">
        <Textarea
          id="assistant-about"
          rows={5}
          value={form.about}
          onChange={(e) => set("about", e.target.value)}
          placeholder="We're open Mon–Fri, 9–5. Shipping is free over $50. Refunds within 30 days."
        />
      </Field>
      {tones.length > 0 && (
        <div className="grid gap-1.5">
          <span className="text-sm font-medium text-ink">
            Tone
          </span>
          <SegmentedControl
            label="Tone"
            value={form.tone}
            options={tones.map((tone) => ({ value: tone, label: toneLabel(tone) }))}
            onChange={(tone) => set("tone", tone)}
            className="w-fit"
          />
        </div>
      )}
      <div className="grid gap-4 md:grid-cols-2">
        <TextField
          id="assistant-sender"
          label="Sender name"
          value={form.senderName}
          onChange={(e) => set("senderName", e.target.value)}
          placeholder="Ada at Acme"
        />
        <Field id="assistant-signature" label="Signature">
          <Textarea
            id="assistant-signature"
            rows={3}
            value={form.signature}
            onChange={(e) => set("signature", e.target.value)}
            placeholder={"Ada Lovelace\nAcme Ltd"}
          />
        </Field>
      </div>
    </div>
  );
}
