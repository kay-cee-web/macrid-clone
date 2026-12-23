"use client";

import { toast } from "sonner";
import { useAsync } from "@/hooks/useAsync";
import { notFoundOf } from "@/lib/developer/deliveries";
import { fetchDelivery } from "@/services/webhookDeliveries";

type Options = {
  webhookId: string;
  deliveryId: string;
  /** 404 "Delivery not found." (aged out of the 30 days, say): back to the list. */
  onMissing: () => void;
  /** 404 "Webhook not found.": the whole log closes. */
  onWebhookGone: () => void;
};

/**
 * One delivery with its full `payload` and `response_body`, which the list
 * rows don't carry. A 404 toasts the server's words and leaves the detail.
 */
export function useWebhookDelivery({ webhookId, deliveryId, onMissing, onWebhookGone }: Options) {
  return useAsync(
    async () => {
      try {
        return await fetchDelivery(webhookId, deliveryId);
      } catch (err) {
        console.error("❌ Could not load that delivery", { webhookId, deliveryId }, err);
        const missing = notFoundOf(err);
        if (missing) {
          // The toast id keeps a double effect run from toasting twice.
          toast.error(missing.message, { id: `delivery-missing-${deliveryId}` });
          if (missing.kind === "webhook") onWebhookGone();
          else onMissing();
        }
        throw err;
      }
    },
    [webhookId, deliveryId],
    "Could not load that delivery",
  );
}
