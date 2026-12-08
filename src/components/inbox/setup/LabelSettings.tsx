"use client";

import { SettingRow } from "@/components/settings/SettingsSection";
import { Switch } from "@/components/ui/Switch";
import { Textarea } from "@/components/ui/Textarea";
import type { AssistantForm } from "@/lib/inbox/assistantForm";

type LabelSettingsProps = {
  form: AssistantForm;
  /** Gmail only: other providers have no labels. */
  canLabel: boolean;
  set: <K extends keyof AssistantForm>(key: K, value: AssistantForm[K]) => void;
};

type SwitchKey = "applyLabels" | "priorityLabel" | "reviewLabel" | "saveDrafts";

const LABEL_SWITCHES: { key: SwitchKey; label: string; description: string }[] = [
  { key: "applyLabels", label: "Gmail labels", description: "Labels each email with its category." },
  { key: "priorityLabel", label: "High Priority label", description: "On urgent mail." },
  { key: "reviewLabel", label: "Needs Review label", description: "On mail that needs you." },
];

/** Labels (Gmail only), drafts in the mailbox, and senders it leaves alone. */
export function LabelSettings({ form, canLabel, set }: LabelSettingsProps) {
  const switches: typeof LABEL_SWITCHES = [
    ...(canLabel ? LABEL_SWITCHES : []),
    { key: "saveDrafts", label: "Save drafts", description: "Puts each reply in your Drafts folder too." },
  ];

  return (
    <div className="divide-y divide-line overflow-hidden rounded-[14px] border border-line bg-surface">
      {switches.map(({ key, label, description }) => (
        <SettingRow key={key} label={label} description={description} htmlFor={`assistant-${key}`}>
          <Switch id={`assistant-${key}`} label={label} checked={form[key]} onChange={(on) => set(key, on)} />
        </SettingRow>
      ))}
      <div className="grid gap-2 p-4">
        <label htmlFor="assistant-skip" className="text-sm font-medium text-ink">
          Senders to ignore
        </label>
        <Textarea
          id="assistant-skip"
          rows={3}
          value={form.skipSenders}
          onChange={(e) => set("skipSenders", e.target.value)}
          placeholder={"newsletter@example.com\nnoreply@shop.com"}
          className="font-mono"
        />
        <span className="text-xs text-faint">One address per line.</span>
      </div>
    </div>
  );
}
