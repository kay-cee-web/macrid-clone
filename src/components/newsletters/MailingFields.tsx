"use client";

import { useRef, useState } from "react";
import { Sparkles } from "lucide-react";
import { MergeTagChips } from "@/components/campaigns/MergeTagChips";
import { PlaceholderNote } from "@/components/campaigns/PlaceholderNote";
import { SenderPicker } from "@/components/campaigns/SenderPicker";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { TextField } from "@/components/ui/TextField";
import { useAsync } from "@/hooks/useAsync";
import type { MailingDraft } from "@/hooks/useMailingDraft";
import { insertAt } from "@/lib/campaigns/sequenceForm";
import { placeholdersIn } from "@/lib/inbox/text";
import { fetchLists } from "@/services/lists";
import type { CampaignSender, SenderValue } from "@/types/campaigns";

type MailingFieldsProps = {
  draft: MailingDraft;
  /** An issue goes to its newsletter's list as its sender; a one-send picks both. */
  oneSend: boolean;
  sender: SenderValue;
  senders: CampaignSender[] | null;
};

/** Who it goes to (one-sends), an AI first draft, then the subject and message. */
export function MailingFields({ draft, oneSend, sender, senders }: MailingFieldsProps) {
  const lists = useAsync(() => (oneSend ? fetchLists() : Promise.resolve([])), [oneSend], "Could not load your lists");
  const [topic, setTopic] = useState("");
  /** The message box, kept from its last focus so a merge tag goes in at its caret. */
  const body = useRef<HTMLTextAreaElement | null>(null);
  const writing = draft.busy === "write";

  function insert(tag: string) {
    const el = body.current;
    const next = insertAt(draft.body, tag, el?.selectionStart ?? null, el?.selectionEnd ?? null);
    draft.setBody(next.value);
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(next.caret, next.caret);
    });
  }

  return (
    <div className="grid gap-4">
      {oneSend && (
        <div className="grid items-start gap-4 sm:grid-cols-2">
          <Field id="mailing-list" label="Send to" error={lists.error ?? undefined}>
            <Select id="mailing-list" value={draft.listId} disabled={!lists.data} onChange={(e) => draft.setListId(e.target.value)}>
              <option value="">{lists.data ? "Pick a list" : "Loading…"}</option>
              {lists.data?.map((list) => <option key={list.id} value={list.id}>{list.name} ({list.contactsCount.toLocaleString()})</option>)}
            </Select>
          </Field>
          <SenderPicker id="mailing-sender" value={sender} senders={senders} onChange={draft.setSender} />
        </div>
      )}

      <form
        className="flex flex-wrap items-center gap-2 rounded-xl bg-raised/60 p-2"
        onSubmit={(event) => {
          event.preventDefault();
          if (topic.trim()) void draft.write(topic.trim());
        }}
      >
        <label htmlFor="mailing-topic" className="sr-only">What should it be about?</label>
        <Input id="mailing-topic" value={topic} onChange={(e) => setTopic(e.target.value)} disabled={writing}
          placeholder="What should it be about?" className="h-9 min-w-0 flex-1 basis-60" />
        <Button type="submit" variant="secondary" size="md" loading={writing} disabled={!topic.trim() || Boolean(draft.busy)} icon={<Sparkles className="size-4" />}>
          {writing ? "Writing…" : "Write it with AI"}
        </Button>
      </form>

      <TextField id="mailing-subject" label="Subject" value={draft.subject} onChange={(e) => draft.setSubject(e.target.value)} disabled={writing} />
      <Field id="mailing-body" label="Message">
        <Textarea id="mailing-body" rows={12} value={draft.body} disabled={writing} onChange={(e) => draft.setBody(e.target.value)}
          onFocus={(e) => {
            body.current = e.currentTarget;
          }} />
      </Field>
      <MergeTagChips onInsert={insert} />
      <PlaceholderNote placeholders={placeholdersIn(draft.subject, draft.body)} />
    </div>
  );
}
