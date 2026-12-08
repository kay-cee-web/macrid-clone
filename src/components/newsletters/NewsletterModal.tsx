"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { SenderPicker } from "@/components/campaigns/SenderPicker";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { SwitchField } from "@/components/ui/SwitchField";
import { Textarea } from "@/components/ui/Textarea";
import { TextField } from "@/components/ui/TextField";
import { useAsync } from "@/hooks/useAsync";
import { extractApiError, fieldErrors } from "@/lib/api/errors";
import { defaultSender, senderIds, senderValueOf } from "@/lib/campaigns/sender";
import { fetchCampaignSenders } from "@/services/campaignSenders";
import { fetchLists } from "@/services/lists";
import { saveNewsletter } from "@/services/newsletters";
import type { Newsletter } from "@/types/newsletter";

type NewsletterModalProps = { newsletter: Newsletter | null; onClose: () => void; onSaved: () => void };

/** Create or edit a newsletter: its voice, who sends it and the list it goes to. */
export function NewsletterModal({ newsletter, onClose, onSaved }: NewsletterModalProps) {
  const [name, setName] = useState(newsletter?.name ?? "");
  const [about, setAbout] = useState(newsletter?.about ?? "");
  const [listId, setListId] = useState(newsletter?.listId ?? "");
  const [active, setActive] = useState(newsletter?.isActive ?? true);
  const [picked, setPicked] = useState<string | null>(newsletter ? senderValueOf(newsletter) || null : null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [problem, setProblem] = useState("");
  const [saving, setSaving] = useState(false);
  const lists = useAsync(fetchLists, [], "Could not load your lists");
  const senders = useAsync(fetchCampaignSenders, [], "Could not load your senders");
  const sender = picked ?? defaultSender(senders.data ?? []);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) return setErrors({ name: "Name it." });
    setSaving(true);
    setProblem("");
    try {
      const input = { name: name.trim(), about: about.trim() || null, is_active: active, ...senderIds(sender), ...(listId && { list_id: Number(listId) }) };
      await saveNewsletter(newsletter?.id ?? null, input);
      console.log(newsletter ? "💾 Newsletter saved" : "✅ Newsletter created", { name: input.name });
      toast.success(newsletter ? "Newsletter saved." : "Newsletter created.");
      onSaved();
      onClose();
    } catch (err) {
      const message = extractApiError(err, "Could not save the newsletter");
      setErrors(fieldErrors(err));
      setProblem(message);
      toast.error(message);
      setSaving(false);
    }
  }

  return (
    <Modal open onClose={onClose} title={newsletter ? `Edit ${newsletter.name}` : "New newsletter"}>
      <form onSubmit={onSubmit} className="grid gap-4" noValidate>
        {(problem || lists.error || senders.error) && <Alert>{problem || lists.error || senders.error}</Alert>}
        <TextField id="newsletter-name" label="Name" value={name} error={errors.name} placeholder="The Monday Note"
          onChange={(e) => { setName(e.target.value); setErrors({}); }} />
        <Field id="newsletter-about" label="What it's about and its voice" hint="AI drafts follow it.">
          <Textarea id="newsletter-about" rows={3} value={about} onChange={(e) => setAbout(e.target.value)}
            placeholder="Weekly tips for small clinics on getting more bookings. Warm, practical, no jargon." />
        </Field>
        <SenderPicker id="newsletter-sender" value={sender} senders={senders.data} onChange={setPicked} />
        <Field id="newsletter-list" label="Subscribers" error={errors.list_id}>
          <Select id="newsletter-list" value={listId} disabled={!lists.data} onChange={(e) => setListId(e.target.value)}>
            {(!newsletter || !listId) && <option value="">{lists.data ? "Start a new list" : "Loading…"}</option>}
            {lists.data?.map((list) => <option key={list.id} value={list.id}>{list.name}</option>)}
          </Select>
        </Field>
        <SwitchField id="newsletter-active" label="Taking signups" checked={active} onChange={setActive} />
        <div className="flex justify-end gap-2 pt-1">
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={saving}>{newsletter ? "Save" : "Create newsletter"}</Button>
        </div>
      </form>
    </Modal>
  );
}
