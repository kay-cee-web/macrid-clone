"use client";

import { RecordsSection } from "@/components/records/RecordsSection";
import { Button } from "@/components/ui/Button";
import { useAssistantForm } from "@/hooks/useAssistantForm";
import { CUSTOM_PROVIDER } from "@/services/mailboxes";
import type { AssistantMailbox } from "@/types/inboxAssistant";
import { AssistantStatus } from "./AssistantStatus";
import { CategoryTable } from "./CategoryTable";
import { LabelSettings } from "./LabelSettings";
import { ReplySettings } from "./ReplySettings";
import { SmtpSettings } from "./SmtpSettings";

type AssistantPanelProps = {
  mailbox: AssistantMailbox;
  tones: string[];
  onSaved: (saved: AssistantMailbox) => void;
};

/**
 * Everything the assistant does for one mailbox. Mount it with `key` set to the
 * mailbox id, so switching mailboxes starts a fresh form.
 */
export function AssistantPanel({ mailbox, tones, onSaved }: AssistantPanelProps) {
  const assistant = useAssistantForm(mailbox, onSaved);
  const { form, errors, set } = assistant;
  // SMTP is the custom server's to give; a preset mailbox that somehow can't send gets the fields too.
  const ownServer = mailbox.provider === CUSTOM_PROVIDER || !mailbox.canSend;

  return (
    <div className="grid gap-10">
      <AssistantStatus
        mailbox={mailbox}
        switching={assistant.saving === "enabled"}
        onToggle={(on) => void assistant.setEnabled(on)}
      />

      <RecordsSection title="Replies">
        <ReplySettings form={form} tones={tones} set={set} />
      </RecordsSection>

      <RecordsSection title="Categories">
        <CategoryTable
          categories={form.categories}
          errors={errors}
          canSend={mailbox.canSend}
          onChange={assistant.setCategory}
          onAdd={assistant.addCategory}
          onRemove={assistant.removeCategory}
        />
      </RecordsSection>

      <RecordsSection title={mailbox.canLabel ? "Labels and drafts" : "Drafts"}>
        <LabelSettings form={form} canLabel={mailbox.canLabel} set={set} />
      </RecordsSection>

      {ownServer && (
        <RecordsSection title="Sending" description="Your outgoing mail server, for sending replies.">
          <SmtpSettings form={form} errors={errors} canSend={mailbox.canSend} set={set} />
        </RecordsSection>
      )}

      {assistant.dirty && (
        <div className="sticky bottom-4 z-10 flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-line bg-surface/95 px-4 py-3 shadow-float backdrop-blur">
          <span className="text-sm text-ink">Unsaved changes</span>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" disabled={assistant.saving === "form"} onClick={assistant.reset}>
              Discard
            </Button>
            <Button size="sm" loading={assistant.saving === "form"} onClick={() => void assistant.save()}>
              Save changes
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
