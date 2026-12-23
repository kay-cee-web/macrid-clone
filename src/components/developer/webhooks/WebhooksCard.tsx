"use client";

import { CircleAlert, ExternalLink, Plus, Webhook as WebhookIcon } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { DataTable } from "@/components/ui/DataTable";
import { EmptyState } from "@/components/ui/EmptyState";
import { buttonStyles } from "@/components/ui/button-styles";
import { useAsync } from "@/hooks/useAsync";
import { fetchWebhooks } from "@/services/webhooks";
import { CardHeader } from "../CardHeader";
import { ClickableRows, webhookColumns } from "./WebhookColumns";
import { WebhookDialogs } from "./WebhookDialogs";
import { useWebhookActions } from "./useWebhookActions";
import { useWebhookRows } from "./useWebhookRows";

/**
 * Settings › Developers › Webhooks (handoff 2026-12-14): signed POSTs to the
 * owner's URL when something happens. The card reads GET /webhooks on its own,
 * so it shows even when the API keys read above it failed. A click on a row
 * opens its delivery log; the (…) menu has the rest.
 */
export function WebhooksCard({ docsUrl }: { docsUrl: string }) {
  const load = useAsync(fetchWebhooks, [], "Could not load your webhooks");
  const list = useWebhookRows(load.data);
  const actions = useWebhookActions(list, load.reload);
  const events = load.data?.events ?? [];
  const limit = load.data?.limit ?? 10;
  const atLimit = list.rows.length >= limit;

  return (
    <section className="grid gap-4">
      <CardHeader title="Webhooks" description="Send events to Zapier, Make, Slack or your own server the moment they happen.">
        <a href={`${docsUrl}#webhooks`} target="_blank" rel="noreferrer" className={buttonStyles({ variant: "secondary", size: "sm" })}>
          How to verify webhooks
          <ExternalLink className="size-3.5" />
        </a>
        {/* A disabled button takes no pointer events, so the tooltip sits on a wrapper. */}
        <span title={atLimit ? `You can have up to ${limit} webhooks. Delete one first.` : undefined} className="inline-flex">
          <Button
            size="sm"
            icon={<Plus className="size-4" />}
            disabled={!load.data || atLimit}
            onClick={() => actions.setDialog({ kind: "add" })}
          >
            Add webhook
          </Button>
        </span>
      </CardHeader>

      {load.status === "error" && (
        <p role="alert" className="flex flex-wrap items-center gap-2 rounded-xl bg-bad-soft px-4 py-3 text-sm text-bad">
          <CircleAlert className="size-4" />
          {load.error}
          <Button variant="ghost" size="sm" className="ml-auto" loading={load.refreshing} onClick={load.reload}>
            Try again
          </Button>
        </p>
      )}

      {load.data && list.rows.length === 0 ? (
        <EmptyState icon={<WebhookIcon />} title="No webhooks yet" description="Add one to get events at your own URL." />
      ) : (
        (load.data || load.status === "loading") && (
          <ClickableRows>
            <DataTable
              label="Webhooks"
              columns={webhookColumns(events, actions.rowActions)}
              rows={load.data ? list.rows : null}
              rowKey={(row) => row.id}
              skeletonRows={2}
            />
          </ClickableRows>
        )
      )}

      <WebhookDialogs actions={actions} events={events} list={list} />
    </section>
  );
}
