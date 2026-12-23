"use client";

import { useCallback, useState } from "react";
import { toast } from "sonner";
import { extractApiError } from "@/lib/api/errors";
import { isWebhookGone, withoutSecret } from "@/lib/developer/webhookForm";
import { deleteWebhook, rotateWebhookSecret, updateWebhook } from "@/services/webhooks";
import type { Webhook, WebhookWithSecret } from "@/types/webhook";
import type { WebhookRowActions } from "./WebhookColumns";
import { useSendTest } from "./useSendTest";
import type { WebhookRows } from "./useWebhookRows";

/** The one dialog the card has open. `secret` holds a rotated secret for its reveal, and nothing else does. */
export type WebhookDialog =
  | { kind: "add" }
  | { kind: "edit" | "test" | "log" | "rotate" | "delete"; webhook: Webhook }
  | { kind: "secret"; webhook: WebhookWithSecret };

export type WebhookActions = ReturnType<typeof useWebhookActions>;

/**
 * Everything the Webhooks card does to a row. Each action replaces or removes
 * the row on success and toasts; a 404 "Webhook not found." toasts and re-reads
 * the list, since the row is gone. Failures are logged with the error, never a
 * secret.
 */
export function useWebhookActions(list: WebhookRows, reload: () => void) {
  const [dialog, setDialog] = useState<WebhookDialog | null>(null);
  const close = useCallback(() => setDialog(null), []);
  const gone = useCallback(() => {
    setDialog(null);
    reload();
  }, [reload]);
  const test = useSendTest(gone);

  /** Close only if `kind` is still the open one, so a confirm that resolves into a reveal doesn't close the reveal. */
  const closeIf = (kind: WebhookDialog["kind"]) => () => setDialog((open) => (open?.kind === kind ? null : open));

  function failed(err: unknown, fallback: string): boolean {
    console.error(`${fallback}:`, err);
    toast.error(extractApiError(err, fallback));
    if (!isWebhookGone(err)) return false;
    reload();
    return true;
  }

  async function setActive(webhook: Webhook, isActive: boolean) {
    try {
      list.replace(await updateWebhook(webhook.id, { isActive }));
      toast.success(isActive ? "Webhook turned on." : "Webhook turned off.");
    } catch (err) {
      failed(err, isActive ? "Could not turn that webhook on" : "Could not turn that webhook off");
    }
  }

  /** For the Rotate confirm: true closes it (into the reveal, or after a 404). */
  async function confirmRotate(): Promise<boolean> {
    if (dialog?.kind !== "rotate") return false;
    try {
      const rotated = await rotateWebhookSecret(dialog.webhook.id);
      list.replace(withoutSecret(rotated));
      setDialog({ kind: "secret", webhook: rotated });
      return true;
    } catch (err) {
      return failed(err, "Could not rotate the signing secret");
    }
  }

  async function confirmDelete(): Promise<boolean> {
    if (dialog?.kind !== "delete") return false;
    try {
      toast.success(await deleteWebhook(dialog.webhook.id));
      list.remove(dialog.webhook.id);
      return true;
    } catch (err) {
      return failed(err, "Could not delete that webhook");
    }
  }

  const rowActions: WebhookRowActions = {
    open: (webhook) => setDialog({ kind: "log", webhook }),
    sendTest: (webhook) => {
      setDialog({ kind: "test", webhook });
      void test.run(webhook.id);
    },
    edit: (webhook) => setDialog({ kind: "edit", webhook }),
    setActive: (webhook, isActive) => void setActive(webhook, isActive),
    rotate: (webhook) => setDialog({ kind: "rotate", webhook }),
    remove: (webhook) => setDialog({ kind: "delete", webhook }),
  };

  /** Leaving the log or a test re-reads the list: a resend or a test moves the row's last delivery. */
  function closeAndReload() {
    test.reset();
    setDialog(null);
    reload();
  }

  return { dialog, setDialog, close, closeIf, gone, test, rowActions, confirmRotate, confirmDelete, closeAndReload };
}
