"use client";

import { Alert } from "@/components/ui/Alert";
import { Modal } from "@/components/ui/Modal";
import { Skeleton } from "@/components/ui/Skeleton";
import { useAsync } from "@/hooks/useAsync";
import { useMailingDraft } from "@/hooks/useMailingDraft";
import { defaultSender } from "@/lib/campaigns/sender";
import { fetchCampaignSenders } from "@/services/campaignSenders";
import { fetchMailing } from "@/services/mailings";
import type { Mailing, Newsletter } from "@/types/newsletter";
import { MailingFields } from "./MailingFields";
import { MailingSendControls } from "./MailingSendControls";

type MailingEditorModalProps = {
  /** A draft to reopen; none starts a new one. */
  mailingId?: string;
  /** Writing an issue of this newsletter; none makes it a one-send. */
  newsletter: Newsletter | null;
  onClose: () => void;
  /** Saved, sent or scheduled: the history should read again. */
  onChanged: () => void;
};

function MailingEditor({ mailing, newsletter, onClose, onChanged }: Omit<MailingEditorModalProps, "mailingId"> & { mailing: Mailing | null }) {
  const draft = useMailingDraft(mailing, newsletter, onChanged);
  const senders = useAsync(fetchCampaignSenders, [], "Could not load your senders");
  const sender = draft.sender ?? defaultSender(senders.data ?? []);
  const audience = newsletter ? `everyone subscribed to ${newsletter.name}` : "everyone on the list";

  return (
    <div className="grid gap-4">
      {draft.problem && <Alert>{draft.problem}</Alert>}
      <MailingFields draft={draft} oneSend={!newsletter} sender={sender} senders={senders.data} />
      <MailingSendControls draft={draft} sender={sender} audience={audience} onSent={onClose} />
    </div>
  );
}

/**
 * The issue / one-send editor (handoff 2026-12-07). A draft reopened from the
 * history is read first, since only the single read carries its message.
 */
export function MailingEditorModal({ mailingId, newsletter, onClose, onChanged }: MailingEditorModalProps) {
  const loaded = useAsync(() => (mailingId ? fetchMailing(mailingId) : Promise.resolve(null)), [mailingId], "Could not open that email");
  const title = newsletter ? `${mailingId ? "Issue" : "New issue"} of ${newsletter.name}` : mailingId ? "One-send" : "New one-send";

  return (
    <Modal open onClose={onClose} size="lg" title={title}>
      {loaded.status === "error" ? (
        <Alert>{loaded.error}</Alert>
      ) : loaded.status === "loading" ? (
        <div className="grid gap-3"><Skeleton className="h-10" /><Skeleton className="h-64" /></div>
      ) : (
        <MailingEditor mailing={loaded.data} newsletter={newsletter} onClose={onClose} onChanged={onChanged} />
      )}
    </Modal>
  );
}
