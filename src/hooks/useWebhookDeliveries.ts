"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useAsync } from "@/hooks/useAsync";
import { extractApiError } from "@/lib/api/errors";
import { DELIVERIES_PER_PAGE, matchesQuery, notFoundOf, type StatusFilter } from "@/lib/developer/deliveries";
import { fetchDeliveries, resendDelivery } from "@/services/webhookDeliveries";
import type { DeliveryQuery, DeliveryResult, WebhookDelivery } from "@/types/webhook";

/** A resend's answer, kept beside the delivery it was sent from (the row or the detail shows it). */
export type ResendOutcome = { sourceId: string; result: DeliveryResult };

type Options = {
  webhookId: string;
  /** The webhook was deleted elsewhere (404 "Webhook not found."): the log closes. */
  onWebhookGone: () => void;
};

/**
 * One webhook's delivery log: the Status and Event filters, server paging
 * (20 a page) and Resend. A filter change goes back to page 1. A resend's new
 * delivery is put at the top of the list (page 1) when it fits the filters.
 */
export function useWebhookDeliveries({ webhookId, onWebhookGone }: Options) {
  const [status, setStatusValue] = useState<StatusFilter>("");
  const [event, setEventValue] = useState("");
  const [page, setPage] = useState(1);
  // Resent deliveries shown before the next read; tied to the query they were added under.
  const [added, setAdded] = useState<{ key: string; rows: WebhookDelivery[] }>({ key: "", rows: [] });
  const [resending, setResending] = useState("");
  const [outcome, setOutcome] = useState<ResendOutcome | null>(null);

  const query: DeliveryQuery = { status, event, page, perPage: DELIVERIES_PER_PAGE };
  const key = [webhookId, status, event, page].join("|");

  const list = useAsync(
    async () => {
      try {
        return { key, ...(await fetchDeliveries(webhookId, query)) };
      } catch (err) {
        console.error("❌ Could not load the delivery log", err);
        // Any 404 here is the webhook itself: the toast id keeps a double effect run from toasting twice.
        if (notFoundOf(err)) {
          toast.error(extractApiError(err, "Webhook not found."), { id: `webhook-gone-${webhookId}` });
          onWebhookGone();
        }
        throw err;
      }
    },
    [key],
    "Could not load the delivery log",
  );

  const data = list.data;
  const serverIds = new Set(data?.deliveries.map((row) => row.id));
  const extra = added.key === key ? added.rows.filter((row) => !serverIds.has(row.id)) : [];
  const rows = data ? [...extra, ...data.deliveries] : null;

  function setStatus(next: StatusFilter) {
    setStatusValue(next);
    setPage(1);
    setOutcome(null);
  }

  function setEvent(next: string) {
    setEventValue(next);
    setPage(1);
    setOutcome(null);
  }

  /** Send the same event again now. The answer shows in place (and toasts) whether or not it got through. */
  async function resend(delivery: WebhookDelivery) {
    setResending(delivery.id);
    try {
      const result = await resendDelivery(webhookId, delivery.id);
      console.log("📡 Delivery resent", { webhookId, deliveryId: delivery.id, ok: result.ok, newId: result.delivery?.id });
      setOutcome({ sourceId: delivery.id, result });
      if (result.ok) toast.success(result.message);
      else toast.error(result.message);
      const fresh = result.delivery;
      if (fresh && matchesQuery(fresh, query)) {
        // On page 1 it goes on top in place; elsewhere page 1 is read again, which has it on top.
        if (page === 1) setAdded((prev) => ({ key, rows: [fresh, ...(prev.key === key ? prev.rows : [])] }));
        else setPage(1);
      }
    } catch (err) {
      console.error("❌ Could not resend that delivery", err);
      const missing = notFoundOf(err);
      toast.error(missing?.message ?? extractApiError(err, "Could not resend that delivery"));
      if (missing?.kind === "webhook") onWebhookGone();
      else if (missing) list.reload();
    } finally {
      setResending("");
    }
  }

  return {
    status,
    setStatus,
    event,
    setEvent,
    filtered: Boolean(status || event),
    page,
    setPage,
    lastPage: data?.lastPage ?? 1,
    total: (data?.total ?? 0) + extra.length,
    /** null until the first answer; the last rows stay up while another page or filter loads. */
    rows,
    /** True while a new page or filter is on its way and the old rows are still showing. */
    stale: Boolean(data && data.key !== key),
    loadStatus: list.status,
    error: list.error,
    refreshing: list.refreshing,
    reload: list.reload,
    resend,
    /** The id of the delivery being resent, "" when none. */
    resending,
    outcome,
  };
}

export type DeliveryLogState = ReturnType<typeof useWebhookDeliveries>;
