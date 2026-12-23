import type { ReactNode } from "react";
import { Pencil, Power, PowerOff, RotateCw, ScrollText, Send, Trash2 } from "lucide-react";
import type { Column } from "@/components/ui/DataTable";
import type { MenuItem } from "@/components/ui/Menu";
import { Pill } from "@/components/ui/Pill";
import { cn } from "@/lib/cn";
import { shortEndpoint } from "@/lib/developer/deliveries";
import { eventsSummary } from "@/lib/developer/webhookEvents";
import { timeAgo } from "@/lib/format";
import type { Webhook, WebhookEvent } from "@/types/webhook";
import { RowMenu } from "@/components/ui/RowMenu";

/** What each row's menu can do; the card's `useWebhookActions` supplies these. */
export type WebhookRowActions = {
  open: (webhook: Webhook) => void;
  sendTest: (webhook: Webhook) => void;
  edit: (webhook: Webhook) => void;
  setActive: (webhook: Webhook, isActive: boolean) => void;
  rotate: (webhook: Webhook) => void;
  remove: (webhook: Webhook) => void;
};

/**
 * The Webhooks table. The Endpoint cell is a real button stretched over the
 * whole row (`after:absolute after:inset-0`, the card-title pattern), so a click
 * anywhere opens the delivery log; the Status tooltip and the menu sit above it
 * at `z-10`. Wrap the table in `ClickableRows` so each row is `relative`.
 */
export function webhookColumns(events: WebhookEvent[], actions: WebhookRowActions): Column<Webhook>[] {
  return [
    {
      key: "endpoint",
      header: "Endpoint",
      cell: (row) => (
        <button
          type="button"
          title={row.url}
          onClick={() => actions.open(row)}
          className="grid min-w-0 max-w-[22rem] gap-0.5 text-left after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-accent"
        >
          <span className="truncate font-mono text-xs text-ink">{shortEndpoint(row.url, 44)}</span>
          {row.description && <span className="truncate text-xs text-muted">{row.description}</span>}
          <span className="sr-only">, open delivery log</span>
        </button>
      ),
    },
    { key: "events", header: "Events", wide: true, cell: (row) => <span className="text-muted">{eventsSummary(row.events, events)}</span> },
    { key: "status", header: "Status", cell: (row) => <StatusPill webhook={row} /> },
    { key: "last", header: "Last delivery", wide: true, cell: (row) => <LastDelivery webhook={row} /> },
    { key: "secret", header: "Secret", wide: true, cell: (row) => <code className="font-mono text-xs text-muted">{row.secretHint || "—"}</code> },
    {
      key: "actions",
      header: "Actions",
      hideHeader: true,
      className: "relative z-10 w-12",
      cell: (row) => <RowMenu label={`Actions for ${shortEndpoint(row.url)}`} items={menuItems(row, actions)} />,
    },
  ];
}

/**
 * Makes each DataTable row `relative` (with a hover tint), so the Endpoint
 * button's stretched `::after` covers its own row, not the whole table.
 * DataTable only does this for `rowHref` links.
 */
export function ClickableRows({ children }: { children: ReactNode }) {
  return <div className="[&_tbody_tr]:relative [&_tbody_tr]:transition-colors [&_tbody_tr:hover]:bg-raised">{children}</div>;
}

function menuItems(row: Webhook, actions: WebhookRowActions): MenuItem[] {
  return [
    { label: "Send test", icon: <Send />, onSelect: () => actions.sendTest(row) },
    { label: "Delivery log", icon: <ScrollText />, onSelect: () => actions.open(row) },
    { label: "Edit", icon: <Pencil />, onSelect: () => actions.edit(row) },
    row.isActive
      ? { label: "Turn off", icon: <PowerOff />, onSelect: () => actions.setActive(row, false) }
      : { label: "Turn on", icon: <Power />, onSelect: () => actions.setActive(row, true) },
    { label: "Rotate secret", icon: <RotateCw />, onSelect: () => actions.rotate(row) },
    { label: "Delete", icon: <Trash2 />, tone: "danger", onSelect: () => actions.remove(row) },
  ];
}

/** Green Active, grey Off, or red Switched off (30 failures in a row) with the server's reason on hover. */
function StatusPill({ webhook }: { webhook: Webhook }) {
  if (webhook.disabledReason) {
    return (
      <span title={webhook.disabledReason} className="relative z-10 inline-flex">
        <Pill tone="bad" dot>
          Switched off
        </Pill>
        <span className="sr-only">: {webhook.disabledReason}</span>
      </span>
    );
  }
  return webhook.isActive ? (
    <Pill tone="good" dot>
      Active
    </Pill>
  ) : (
    <Pill>Off</Pill>
  );
}

/**
 * "200 · 2 minutes ago", red when the code isn't 2xx (or there was no answer at
 * all); "No deliveries yet" before the first.
 */
function LastDelivery({ webhook }: { webhook: Webhook }) {
  const { lastStatus, lastDeliveryAt } = webhook;
  if (lastStatus === null && !lastDeliveryAt) return <span className="text-faint">No deliveries yet</span>;
  const ok = lastStatus !== null && lastStatus >= 200 && lastStatus < 300;
  const when = timeAgo(lastDeliveryAt);
  return (
    <span className={cn("whitespace-nowrap", ok ? "text-muted" : "text-bad")}>
      {lastStatus === null ? "No answer" : <span className="font-mono">{lastStatus}</span>}
      {when && ` · ${when}`}
    </span>
  );
}
