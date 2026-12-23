"use client";

import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Spinner } from "@/components/ui/Spinner";
import { breakableUrl } from "@/lib/developer/deliveries";
import type { Webhook } from "@/types/webhook";
import { DeliveryOutcome } from "./DeliveryOutcome";
import type { SendTest } from "./useSendTest";

type WebhookTestModalProps = { webhook: Webhook; test: SendTest; onClose: () => void };

/**
 * Send test from the row menu: the request starts on the click (the card owns
 * `test`), so this shows the wait — up to 10 s — then the result, with Send
 * again for a second try.
 */
export function WebhookTestModal({ webhook, test, onClose }: WebhookTestModalProps) {
  return (
    <Modal
      open
      onClose={onClose}
      size="md"
      title="Send a test event"
      description={<span className="font-mono text-xs">{breakableUrl(webhook.url)}</span>}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
          <Button variant="secondary" loading={test.running} onClick={() => void test.run(webhook.id)}>
            Send again
          </Button>
        </>
      }
    >
      {test.running ? (
        <p className="flex items-center gap-2.5 text-sm text-muted">
          <Spinner label="Sending a test event" />
          Waiting for your endpoint (up to 10 seconds)…
        </p>
      ) : (
        test.result && <DeliveryOutcome result={test.result} />
      )}
    </Modal>
  );
}
