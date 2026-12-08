"use client";

import { useRef } from "react";
import { Trash2 } from "lucide-react";
import { MergeTagChips } from "@/components/campaigns/MergeTagChips";
import { PlaceholderNote } from "@/components/campaigns/PlaceholderNote";
import { Field } from "@/components/ui/Field";
import { IconButton } from "@/components/ui/IconButton";
import { Select } from "@/components/ui/Select";
import { SwitchField } from "@/components/ui/SwitchField";
import { Textarea } from "@/components/ui/Textarea";
import { TextField } from "@/components/ui/TextField";
import { SEND_IF } from "@/data/campaigns";
import { delayLabel } from "@/lib/campaigns/sequence";
import { insertAt, type FormStep } from "@/lib/campaigns/sequenceForm";
import { placeholdersIn } from "@/lib/inbox/text";

type StepEditorProps = {
  step: FormStep;
  index: number;
  errors: Record<string, string>;
  onChange: (changes: Partial<FormStep>) => void;
  /** Absent for the only step: a sequence needs one. */
  onRemove?: () => void;
};

type Target = { field: "subject" | "body"; el: HTMLInputElement | HTMLTextAreaElement };

/** "Wait 2 days, 3 hours", then who it goes to and what it says. Merge tags go in at the caret of the last field touched. */
export function StepEditor({ step, index, errors, onChange, onRemove }: StepEditorProps) {
  const target = useRef<Target | null>(null);
  const id = `step-${step.uid}`;
  const clamp = (value: string, max: number) => Math.min(max, Math.max(0, Math.floor(Number(value) || 0)));

  function insert(tag: string) {
    const current = target.current ?? null;
    const field = current?.field ?? "body";
    const el = current?.el;
    const next = insertAt(step[field], tag, el?.selectionStart ?? null, el?.selectionEnd ?? null);
    onChange(field === "subject" ? { subject: next.value } : { body: next.value });
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(next.caret, next.caret);
    });
  }

  return (
    <li className="grid gap-4 rounded-[14px] border border-line bg-surface p-4 sm:p-5">
      <div className="flex items-center gap-3">
        <span className="grid size-7 place-items-center rounded-full bg-raised font-mono text-xs text-ink ring-1 ring-inset ring-line">{index + 1}</span>
        <span className="flex-1 text-sm text-muted">{delayLabel(step.delayDays, step.delayHours)}</span>
        {onRemove && (
          <IconButton label={`Remove step ${index + 1}`} size="sm" onClick={onRemove}>
            <Trash2 />
          </IconButton>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-[6rem_6rem_minmax(0,1fr)]">
        <TextField id={`${id}-days`} label="Days" type="number" min={0} max={90} value={String(step.delayDays)}
          onChange={(e) => onChange({ delayDays: clamp(e.target.value, 90) })} />
        <TextField id={`${id}-hours`} label="Hours" type="number" min={0} max={23} value={String(step.delayHours)}
          onChange={(e) => onChange({ delayHours: clamp(e.target.value, 23) })} />
        <Field id={`${id}-send-if`} label="Send to">
          <Select id={`${id}-send-if`} value={step.sendIf} onChange={(e) => onChange({ sendIf: e.target.value })}>
            {SEND_IF.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </Select>
        </Field>
      </div>

      <TextField id={`${id}-subject`} label="Subject" value={step.subject} error={errors[`step-${index}-subject`]}
        onFocus={(e) => {
          target.current = { field: "subject", el: e.currentTarget };
        }}
        onChange={(e) => onChange({ subject: e.target.value })} placeholder="Quick question, {{first_name}}" />
      <Field id={`${id}-body`} label="Message" error={errors[`step-${index}-body`]}>
        <Textarea id={`${id}-body`} rows={7} value={step.body}
          onFocus={(e) => {
            target.current = { field: "body", el: e.currentTarget };
          }}
          onChange={(e) => onChange({ body: e.target.value })} />
      </Field>
      <MergeTagChips onInsert={insert} />
      <PlaceholderNote placeholders={placeholdersIn(step.subject, step.body)} />
      <SwitchField id={`${id}-ai`} label="Personalise with AI" hint="Rewrites it for each person. 1 token per email."
        checked={step.aiPersonalize} onChange={(on) => onChange({ aiPersonalize: on })} />
    </li>
  );
}
