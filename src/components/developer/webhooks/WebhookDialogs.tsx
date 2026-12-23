"use client";

import { ConfirmModal } from "@/components/ui/ConfirmModal";
import type { WebhookEvent } from "@/types/webhook";
import { DeliveryLogModal } from "./DeliveryLogModal";
import { WebhookAddModal } from "./WebhookAddModal";
import { WebhookEditModal } from "./WebhookEditModal";
import { WebhookSecretModal } from "./WebhookSecretStep";
import { WebhookTestModal } from "./WebhookTestModal";
import type { WebhookActions } from "./useWebhookActions";
import type { WebhookRows } from "./useWebhookRows";

type WebhookDialogsProps = { actions: WebhookActions; events: WebhookEvent[]; list: WebhookRows };

/** The Webhooks card's dialogs, one open at a time (`actions.dialog`). */
export function WebhookDialogs({ actions, events, list }: WebhookDialogsProps) {
  const { dialog, close, closeIf } = actions;
  if (!dialog) return null;

  switch (dialog.kind) {
    case "add":
      return (
        <WebhookAddModal
          events={events}
          onClose={close}
          onAdded={(webhook, tested) => {
            list.prepend(webhook);
            // A test from the reveal may have moved the row's last delivery.
            if (tested) actions.closeAndReload();
          }}
        />
      );
    case "edit":
      return <WebhookEditModal webhook={dialog.webhook} events={events} onClose={close} onSaved={list.replace} onGone={actions.gone} />;
    case "test":
      return <WebhookTestModal webhook={dialog.webhook} test={actions.test} onClose={actions.closeAndReload} />;
    case "log":
      // The log closes itself on "Webhook not found."; re-reading drops the row then, and picks up resends.
      return <DeliveryLogModal webhook={dialog.webhook} events={events} onClose={actions.closeAndReload} />;
    case "secret":
      return <WebhookSecretModal webhook={dialog.webhook} onDone={(tested) => (tested ? actions.closeAndReload() : close())} />;
    case "rotate":
      return (
        <ConfirmModal
          title="Rotate the signing secret?"
          description="The current secret stops working immediately; update it wherever you check signatures."
          confirmLabel="Rotate secret"
          onConfirm={actions.confirmRotate}
          onClose={closeIf("rotate")}
        />
      );
    case "delete":
      return (
        <ConfirmModal
          title="Delete this webhook?"
          description="Events stop going to this URL and its delivery log is deleted."
          confirmLabel="Delete webhook"
          onConfirm={actions.confirmDelete}
          onClose={closeIf("delete")}
        />
      );
  }
}
