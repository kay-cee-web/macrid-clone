import { Pill } from "@/components/ui/Pill";
import { deliveryResult } from "@/lib/developer/deliveries";
import type { WebhookDelivery } from "@/types/webhook";

/**
 * The Result cell: green "Delivered · 200", amber "Retrying · attempt 2 of 7 ·
 * next at 10:35 AM", red "Failed · 500". The endpoint's error is the tooltip.
 */
export function DeliveryResultPill({ delivery }: { delivery: WebhookDelivery }) {
  const { label, tone } = deliveryResult(delivery);
  return (
    <span title={delivery.error || undefined}>
      <Pill tone={tone} dot>
        {label}
      </Pill>
    </span>
  );
}
