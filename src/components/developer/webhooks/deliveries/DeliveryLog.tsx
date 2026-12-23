"use client";

import { CircleAlert, Webhook } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import type { DeliveryLogState } from "@/hooks/useWebhookDeliveries";
import { deliveriesCount } from "@/lib/developer/deliveries";
import type { WebhookDelivery, WebhookEvent } from "@/types/webhook";
import { DeliveryOutcome } from "../DeliveryOutcome";
import { DeliveryFilters } from "./DeliveryFilters";
import { DeliveryTable } from "./DeliveryTable";

type DeliveryLogProps = {
  log: DeliveryLogState;
  events: WebhookEvent[];
  onOpen: (delivery: WebhookDelivery) => void;
};

/** The list half of the log: filters, the last Resend's answer, the table and its pages. */
export function DeliveryLog({ log, events, onOpen }: DeliveryLogProps) {
  const retry = (
    <Button variant="secondary" size="sm" onClick={log.reload} loading={log.refreshing}>
      Try again
    </Button>
  );

  return (
    <div className="grid gap-4">
      <DeliveryFilters
        status={log.status}
        onStatus={log.setStatus}
        event={log.event}
        onEvent={log.setEvent}
        events={events}
        onRefresh={log.reload}
        refreshing={log.refreshing}
      />

      {log.outcome && <DeliveryOutcome result={log.outcome.result} />}

      {log.loadStatus === "error" && log.rows === null ? (
        <EmptyState tone="bad" icon={<CircleAlert />} title="Couldn't load the delivery log" description={log.error} action={retry} />
      ) : (
        <>
          {log.loadStatus === "error" && (
            <Alert className="flex flex-wrap items-center justify-between gap-2">
              <span>{log.error}</span>
              {retry}
            </Alert>
          )}
          {log.rows !== null && log.rows.length === 0 && !log.stale ? (
            <EmptyState icon={<Webhook />} title={log.filtered ? "No deliveries match these filters." : "No deliveries yet."} />
          ) : (
            <DeliveryTable
              // An empty page that's being replaced reads better as skeleton rows than as a bare header.
              rows={log.stale && log.rows?.length === 0 ? null : log.rows}
              stale={log.stale}
              resending={log.resending}
              onOpen={onOpen}
              onResend={(row) => void log.resend(row)}
            />
          )}
        </>
      )}

      {log.rows !== null && log.total > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-mono text-xs text-muted">{deliveriesCount(log.total)}</p>
          <Pagination page={log.page} pageCount={log.lastPage} onPage={log.setPage} label="Delivery log pages" />
        </div>
      )}
    </div>
  );
}
