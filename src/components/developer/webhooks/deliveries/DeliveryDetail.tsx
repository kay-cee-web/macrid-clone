"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { ArrowLeft, RotateCw } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { CopyField } from "@/components/ui/CopyField";
import { Skeleton } from "@/components/ui/Skeleton";
import { useWebhookDelivery } from "@/hooks/useWebhookDelivery";
import type { DeliveryLogState } from "@/hooks/useWebhookDeliveries";
import { prettyJson } from "@/lib/developer/deliveries";
import type { WebhookDelivery } from "@/types/webhook";
import { DeliveryOutcome } from "../DeliveryOutcome";
import { DeliveryFacts } from "./DeliveryFacts";
import { DeliveryResultPill } from "./DeliveryResultPill";

type DeliveryDetailProps = {
  webhookId: string;
  /** The list row: its summary shows at once while the full delivery (payload, response) loads. */
  delivery: WebhookDelivery;
  log: DeliveryLogState;
  onBack: () => void;
  onWebhookGone: () => void;
};

/**
 * One delivery: what was sent (the full JSON payload, with Copy), what the
 * endpoint answered (code and body), the error, and Resend. A 404 "Delivery
 * not found." toasts and goes back to the list.
 */
export function DeliveryDetail({ webhookId, delivery: row, log, onBack, onWebhookGone }: DeliveryDetailProps) {
  const topRef = useRef<HTMLDivElement>(null);
  const detail = useWebhookDelivery({ webhookId, deliveryId: row.id, onMissing: onBack, onWebhookGone });
  const delivery = detail.data ?? row;
  const loading = detail.data === null && detail.status === "loading";
  const outcome = log.outcome?.sourceId === row.id ? log.outcome.result : null;

  // Opened from far down the list: start at the top, where Back is.
  useEffect(() => {
    topRef.current?.scrollIntoView({ block: "start" });
  }, []);

  return (
    <div ref={topRef} className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button variant="ghost" size="sm" icon={<ArrowLeft className="size-4" />} onClick={onBack}>
          Back to log
        </Button>
        <Button
          variant="secondary"
          size="sm"
          loading={log.resending === row.id}
          disabled={Boolean(log.resending)}
          iconRight={<RotateCw className="size-3.5" />}
          onClick={() => void log.resend(row)}
        >
          Resend
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <code className="font-mono text-base text-ink">{delivery.event}</code>
        <DeliveryResultPill delivery={delivery} />
      </div>

      {outcome && <DeliveryOutcome result={outcome} />}
      <DeliveryFacts delivery={delivery} />
      {delivery.error && <Alert>{delivery.error}</Alert>}

      {detail.status === "error" && detail.data === null ? (
        <Alert className="flex flex-wrap items-center justify-between gap-2">
          <span>{detail.error}</span>
          <Button variant="secondary" size="sm" onClick={detail.reload} loading={detail.refreshing}>
            Try again
          </Button>
        </Alert>
      ) : (
        <>
          <Block title="Payload" loading={loading}>
            {delivery.payload === undefined ? (
              <Muted>No payload was stored.</Muted>
            ) : (
              <CopyField label="Payload" variant="block" value={prettyJson(delivery.payload)} />
            )}
          </Block>
          <Block title="Response body" loading={loading}>
            {delivery.responseBody ? (
              <CopyField label="Response body" variant="block" value={delivery.responseBody} />
            ) : (
              <Muted>The endpoint sent no body.</Muted>
            )}
          </Block>
        </>
      )}
    </div>
  );
}

/** A titled part of the detail; a skeleton box while the full delivery loads. */
function Block({ title, loading, children }: { title: string; loading: boolean; children: ReactNode }) {
  return (
    <section className="grid gap-2">
      <h3 className="text-sm font-medium text-ink">{title}</h3>
      {loading ? <Skeleton className="h-28 rounded-xl" /> : children}
    </section>
  );
}

const Muted = ({ children }: { children: ReactNode }) => <p className="text-sm text-muted">{children}</p>;
