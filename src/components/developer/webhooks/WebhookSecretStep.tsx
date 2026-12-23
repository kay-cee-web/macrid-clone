"use client";

import { Send } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import type { WebhookWithSecret } from "@/types/webhook";
import { SecretReveal } from "../SecretReveal";
import { DeliveryOutcome } from "./DeliveryOutcome";
import { useSendTest, type SendTest } from "./useSendTest";

export const SECRET_TITLE = "Copy your signing secret";

type WebhookSecretStepProps = { webhook: WebhookWithSecret; test: SendTest; onDone: () => void };

/**
 * The one-time reveal after Add and Rotate: the full signing secret with Copy,
 * the warning, and Send test event so the owner can check their endpoint
 * before leaving. The secret lives only in the caller's state for this step.
 */
export function WebhookSecretStep({ webhook, test, onDone }: WebhookSecretStepProps) {
  return (
    <SecretReveal
      secretLabel="Signing secret"
      secret={webhook.secret}
      note="Use it to check that requests really come from Dexisphere. It's shown only once."
      onDone={onDone}
    >
      <div className="grid gap-2">
        <div>
          <Button
            variant="secondary"
            size="sm"
            icon={<Send className="size-3.5" />}
            loading={test.running}
            onClick={() => void test.run(webhook.id)}
          >
            {test.running ? "Waiting for your endpoint…" : "Send test event"}
          </Button>
        </div>
        {test.result && <DeliveryOutcome result={test.result} />}
      </div>
    </SecretReveal>
  );
}

/**
 * The reveal on its own, after Rotate secret. `onDone(tested)` says whether a
 * test went out, so the card can re-read the row's last delivery. Closing the
 * dialog any other way counts as Done: the secret is dropped either way.
 */
export function WebhookSecretModal({ webhook, onDone }: { webhook: WebhookWithSecret; onDone: (tested: boolean) => void }) {
  const test = useSendTest();
  const done = () => onDone(test.running || test.result !== null);

  return (
    <Modal open onClose={done} size="md" title={SECRET_TITLE}>
      <WebhookSecretStep webhook={webhook} test={test} onDone={done} />
    </Modal>
  );
}
