"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Field } from "@/components/ui/Field";
import { Select } from "@/components/ui/Select";
import { TextField } from "@/components/ui/TextField";
import { INBOX_SETUP_HREF, PRIORITIES } from "@/data/inbox";
import { useAsync } from "@/hooks/useAsync";
import { categoryLabels } from "@/lib/inbox/assistant";
import { triggerFormFrom, triggerSentence, type EmailTriggerForm as Form } from "@/lib/autopilot/triggerForm";
import { fetchInboxAssistant } from "@/services/inboxAssistant";
import type { Automation } from "@/types/autopilot";

type EmailTriggerFormProps = { automation: Automation; busy: boolean; onApply: (sentence: string) => void };

const toggle = (items: string[], item: string, on: boolean) => (on ? [...items, item] : items.filter((value) => value !== item));

/**
 * The email triggers' settings, applied as a revision ("Change the trigger
 * to: …") because nothing writes the trigger's config directly.
 */
export function EmailTriggerForm({ automation, busy, onApply }: EmailTriggerFormProps) {
  const [form, setForm] = useState<Form>(() => triggerFormFrom(automation.triggerConfig));
  const assistant = useAsync(fetchInboxAssistant, [], "Could not load your mailboxes");
  const mailboxes = assistant.data?.mailboxes ?? [];
  const categories = categoryLabels(mailboxes);
  const sorted = automation.triggerType === "email.sorted";
  const set = (next: Partial<Form>) => setForm((current) => ({ ...current, ...next }));

  if (assistant.data && !mailboxes.length) {
    return (
      <p className="text-sm text-muted">
        No mailbox yet. <Link href={INBOX_SETUP_HREF} className="font-medium text-accent hover:underline">Connect a mailbox</Link>
      </p>
    );
  }

  const apply = () =>
    onApply(triggerSentence(automation.triggerType, form, {
      mailbox: mailboxes.find((mailbox) => mailbox.id === form.mailboxId)?.email,
      categories,
    }));

  return (
    <div className="grid gap-3">
      <Field id="trigger-mailbox" label="Mailbox" hint={sorted ? undefined : "Checks every 5 minutes."}>
        <Select id="trigger-mailbox" value={form.mailboxId} disabled={!assistant.data} onChange={(e) => set({ mailboxId: e.target.value })}>
          <option value="">Every connected mailbox</option>
          {mailboxes.map((mailbox) => <option key={mailbox.id} value={mailbox.id}>{mailbox.email}</option>)}
        </Select>
      </Field>
      {sorted ? (
        <>
          <fieldset className="grid gap-1.5">
            <legend className="pb-1 text-sm font-medium text-ink">Categories (none = any)</legend>
            <div className="flex flex-wrap gap-x-4 gap-y-2">
              {[...categories].map(([key, label]) => (
                <Checkbox key={key} id={`trigger-cat-${key}`} label={label} checked={form.categories.includes(key)}
                  onChange={(e) => set({ categories: toggle(form.categories, key, e.target.checked) })} />
              ))}
            </div>
          </fieldset>
          <fieldset className="grid gap-1.5">
            <legend className="pb-1 text-sm font-medium text-ink">Priority (none = any)</legend>
            <div className="flex flex-wrap gap-x-4 gap-y-2">
              {PRIORITIES.map((priority) => (
                <Checkbox key={priority.value} id={`trigger-pri-${priority.value}`} label={priority.label} checked={form.priorities.includes(priority.value)}
                  onChange={(e) => set({ priorities: toggle(form.priorities, priority.value, e.target.checked) })} />
              ))}
            </div>
          </fieldset>
          <Field id="trigger-review" label="Needs review">
            <Select id="trigger-review" value={form.needsReview} onChange={(e) => set({ needsReview: e.target.value as Form["needsReview"] })}>
              <option value="">Either</option>
              <option value="yes">Only ones that need review</option>
              <option value="no">Only ones that don&apos;t</option>
            </Select>
          </Field>
        </>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField id="trigger-from" label="From contains" value={form.fromContains} placeholder="acme.com" onChange={(e) => set({ fromContains: e.target.value })} />
          <TextField id="trigger-subject" label="Subject contains" value={form.subjectContains} placeholder="invoice" onChange={(e) => set({ subjectContains: e.target.value })} />
        </div>
      )}
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs text-faint">Applying rebuilds it (10 tokens).</span>
        <Button size="sm" variant="secondary" disabled={busy} onClick={apply}>Apply</Button>
      </div>
    </div>
  );
}
