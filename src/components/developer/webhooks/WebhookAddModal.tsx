"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { EMPTY_DRAFT, inputFrom, withoutSecret } from "@/lib/developer/webhookForm";
import { createWebhook } from "@/services/webhooks";
import type { Webhook, WebhookEvent, WebhookWithSecret } from "@/types/webhook";
import { WebhookForm, WebhookFormFooter } from "./WebhookForm";
import { SECRET_TITLE, WebhookSecretStep } from "./WebhookSecretStep";
import { useSendTest } from "./useSendTest";
import { useWebhookDraft } from "./useWebhookDraft";

type WebhookAddModalProps = {
  events: WebhookEvent[];
  onClose: () => void;
  /** The saved row, without its secret; `tested` when a test event went out from the reveal. */
  onAdded: (webhook: Webhook, tested: boolean) => void;
};

/**
 * Add a webhook, then switch the same dialog to the one-time secret reveal.
 * Done (or closing the dialog) drops the secret and hands the row back.
 */
export function WebhookAddModal({ events, onClose, onAdded }: WebhookAddModalProps) {
  const form = useWebhookDraft(EMPTY_DRAFT);
  const test = useSendTest();
  const [created, setCreated] = useState<WebhookWithSecret | null>(null);

  function submit() {
    void form.save(async () => setCreated(await createWebhook(inputFrom(form.draft, events))), "Could not add that webhook");
  }

  function done() {
    if (!created) return onClose();
    const row = withoutSecret(created);
    const tested = test.running || test.result !== null;
    test.reset();
    setCreated(null);
    onAdded(row, tested);
    onClose();
  }

  return (
    <Modal
      open
      onClose={done}
      size={created ? "md" : "lg"}
      title={created ? SECRET_TITLE : "Add a webhook"}
      footer={created ? undefined : <WebhookFormFooter saving={form.saving} submitLabel="Add webhook" onCancel={onClose} />}
    >
      {created ? (
        <WebhookSecretStep webhook={created} test={test} onDone={done} />
      ) : (
        <WebhookForm draft={form.draft} errors={form.errors} events={events} onChange={form.change} onSubmit={submit} />
      )}
    </Modal>
  );
}
