import { CircleAlert, CircleCheck } from "lucide-react";
import { cn } from "@/lib/cn";
import type { DeliveryResult } from "@/types/webhook";

/**
 * The answer to a Send test or a Resend: green "Test delivered · 200 · 182 ms",
 * or red with the server's message and what the endpoint said back. Both routes
 * answer HTTP 200 even when the owner's endpoint fails, so the tone comes from
 * `result.ok`, never the status code. Shared by the Webhooks card and the log.
 */
export function DeliveryOutcome({ result }: { result: DeliveryResult }) {
  const { ok, message, delivery } = result;
  const facts = [
    delivery?.responseCode != null && String(delivery.responseCode),
    delivery?.durationMs != null && `${delivery.durationMs.toLocaleString()} ms`,
  ].filter(Boolean);
  const Icon = ok ? CircleCheck : CircleAlert;

  return (
    <div role="status" className={cn("grid gap-2 rounded-xl px-3 py-2.5 text-sm", ok ? "bg-good-soft text-good" : "bg-bad-soft text-bad")}>
      <p className="flex items-start gap-2">
        <Icon aria-hidden className="mt-0.5 size-4 shrink-0" />
        <span className="min-w-0">
          {message}
          {facts.length > 0 && <span className="font-mono text-xs"> · {facts.join(" · ")}</span>}
        </span>
      </p>
      {!ok && delivery?.responseBody && (
        <pre className="max-h-40 overflow-auto whitespace-pre-wrap break-all rounded-lg bg-surface p-2 font-mono text-xs text-muted ring-1 ring-inset ring-line">
          {delivery.responseBody}
        </pre>
      )}
    </div>
  );
}
