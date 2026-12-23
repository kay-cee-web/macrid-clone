"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { useWebhookDeliveries } from "@/hooks/useWebhookDeliveries";
import { breakableUrl, shortEndpoint } from "@/lib/developer/deliveries";
import type { Webhook, WebhookDelivery, WebhookEvent } from "@/types/webhook";
import { DeliveryDetail } from "./deliveries/DeliveryDetail";
import { DeliveryLog } from "./deliveries/DeliveryLog";

type DeliveryLogModalProps = {
  webhook: Webhook;
  /** The full event list from GET /webhooks, for the Event filter. */
  events: WebhookEvent[];
  onClose: () => void;
};

/**
 * A webhook's delivery log (handoff 2026-12-14), titled with its URL: the list
 * with Status and Event filters, 20 a page, and one delivery's detail in the
 * same dialog ("Back to log"). The list state lives here, so filters and page
 * survive a trip into a delivery and back. A 404 "Webhook not found." closes it.
 */
export function DeliveryLogModal({ webhook, events, onClose }: DeliveryLogModalProps) {
  const log = useWebhookDeliveries({ webhookId: webhook.id, onWebhookGone: onClose });
  const [opened, setOpened] = useState<WebhookDelivery | null>(null);

  return (
    <Modal
      open
      onClose={onClose}
      size="xl"
      title={breakableUrl(shortEndpoint(webhook.url))}
      description="Every event sent here, kept for 30 days."
    >
      {opened ? (
        <DeliveryDetail
          key={opened.id}
          webhookId={webhook.id}
          delivery={opened}
          log={log}
          onBack={() => setOpened(null)}
          onWebhookGone={onClose}
        />
      ) : (
        <DeliveryLog log={log} events={events} onOpen={setOpened} />
      )}
    </Modal>
  );
}
