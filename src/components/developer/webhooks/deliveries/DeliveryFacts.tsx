import type { ReactNode } from "react";
import { durationText } from "@/lib/developer/deliveries";
import { formatDateTime } from "@/lib/format";
import type { WebhookDelivery } from "@/types/webhook";

/** The detail's facts: ids, the endpoint's answer, attempts and the times, in a hairline grid. */
export function DeliveryFacts({ delivery }: { delivery: WebhookDelivery }) {
  const facts: { label: string; value: ReactNode; mono?: boolean }[] = [
    { label: "Event ID", value: delivery.eventId || "—", mono: true },
    { label: "Response code", value: delivery.responseCode ?? "—", mono: true },
    { label: "Time taken", value: durationText(delivery.durationMs), mono: true },
    { label: "Attempts", value: delivery.attempts, mono: true },
    { label: "Sent", value: formatDateTime(delivery.createdAt) || "—" },
    delivery.deliveredAt
      ? { label: "Delivered", value: formatDateTime(delivery.deliveredAt) }
      : { label: "Next retry", value: formatDateTime(delivery.nextRetryAt) || "—" },
  ];

  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-3">
      {facts.map((fact) => (
        <div key={fact.label} className="grid min-w-0 gap-1 bg-surface px-3 py-2.5">
          <dt className="text-xs text-muted">{fact.label}</dt>
          <dd className={fact.mono ? "truncate font-mono text-sm text-ink" : "truncate text-sm text-ink"} title={typeof fact.value === "string" ? fact.value : undefined}>
            {fact.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
