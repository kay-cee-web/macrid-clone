"use client";

import { useCallback, useRef, useState } from "react";
import { toast } from "sonner";
import { extractApiError } from "@/lib/api/errors";
import { isWebhookGone } from "@/lib/developer/webhookForm";
import { testWebhook } from "@/services/webhooks";
import type { DeliveryResult } from "@/types/webhook";

export type SendTest = {
  /** True while the server waits on the owner's endpoint (up to 10 s). */
  running: boolean;
  result: DeliveryResult | null;
  run: (webhookId: string) => Promise<void>;
  /** Forget the result and ignore an answer still on its way. */
  reset: () => void;
};

/**
 * Send test event, shared by the reveal after add / rotate and the row menu.
 * The endpoint's own failure comes back as a red `result` (the call worked);
 * a failed call is shown the same way, since a dialog can cover a toast. Only
 * a 404 "Webhook not found." leaves the panel: it toasts and calls `onGone`.
 */
export function useSendTest(onGone?: () => void): SendTest {
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<DeliveryResult | null>(null);
  // Each run takes a ticket; an answer for an older ticket is dropped.
  const ticket = useRef(0);

  const run = useCallback(
    async (webhookId: string) => {
      const mine = ++ticket.current;
      setRunning(true);
      setResult(null);
      let next: DeliveryResult;
      try {
        next = await testWebhook(webhookId);
      } catch (err) {
        console.error("Could not send a test event", err);
        const message = extractApiError(err, "Could not send a test event");
        next = { ok: false, message, delivery: null };
        if (isWebhookGone(err) && mine === ticket.current) {
          toast.error(message);
          onGone?.();
        }
      }
      if (mine !== ticket.current) return;
      setResult(next);
      setRunning(false);
    },
    [onGone],
  );

  const reset = useCallback(() => {
    ticket.current += 1;
    setRunning(false);
    setResult(null);
  }, []);

  return { running, result, run, reset };
}
