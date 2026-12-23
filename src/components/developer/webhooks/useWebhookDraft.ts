"use client";

import { useState } from "react";
import { toast } from "sonner";
import { extractApiError } from "@/lib/api/errors";
import {
  isWebhookGone, validateDraft, webhookFormErrors, type WebhookDraft, type WebhookFormErrors,
} from "@/lib/developer/webhookForm";

/** Which error a change clears: editing a field takes its own message away (and the form-level one). */
const CLEARS: Record<keyof WebhookDraft, keyof WebhookFormErrors> = {
  url: "url",
  description: "description",
  all: "events",
  names: "events",
};

/**
 * The add / edit webhook form's state: the draft, its errors and the busy flag.
 * `save` runs the client checks, then the request; a refusal lands under its
 * field (or above the form) and is toasted too — a native dialog can cover a
 * toast, so the in-form message is the one that's guaranteed to be seen.
 */
export function useWebhookDraft(initial: WebhookDraft) {
  const [draft, setDraft] = useState(initial);
  const [errors, setErrors] = useState<WebhookFormErrors>({});
  const [saving, setSaving] = useState(false);

  function change(patch: Partial<WebhookDraft>) {
    setDraft((current) => ({ ...current, ...patch }));
    setErrors((current) => {
      const next: WebhookFormErrors = { ...current, form: undefined };
      for (const key of Object.keys(patch) as (keyof WebhookDraft)[]) next[CLEARS[key]] = undefined;
      return next;
    });
  }

  /**
   * Validate, then run `request`. A 404 "Webhook not found." (an edit of a row
   * deleted elsewhere) toasts and calls `onGone` instead of showing in the form.
   */
  async function save(request: () => Promise<void>, fallback: string, onGone?: () => void) {
    const found = validateDraft(draft);
    setErrors(found);
    if (Object.values(found).some(Boolean)) return;
    setSaving(true);
    try {
      await request();
    } catch (err) {
      console.error(`${fallback}:`, err);
      toast.error(extractApiError(err, fallback));
      if (onGone && isWebhookGone(err)) onGone();
      else setErrors(webhookFormErrors(err, fallback));
    }
    setSaving(false);
  }

  return { draft, errors, saving, change, save };
}
