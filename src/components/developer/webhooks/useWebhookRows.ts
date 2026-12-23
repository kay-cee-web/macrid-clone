"use client";

import { useState } from "react";
import type { Webhook, WebhooksLoad } from "@/types/webhook";

export type WebhookRows = {
  rows: Webhook[];
  /** After an edit or Turn off/on: the server's row in place of ours. */
  replace: (webhook: Webhook) => void;
  remove: (id: string) => void;
  /** After an add: the new row at the top (lists are newest first). */
  prepend: (webhook: Webhook) => void;
};

/**
 * The table's rows: what GET /webhooks returned, plus the local changes made
 * since, so an action shows without waiting on a re-read. A fresh read (a
 * reload) starts over from the server's list — reset during render, not in an
 * effect, as `useChat` does.
 */
export function useWebhookRows(data: WebhooksLoad | null): WebhookRows {
  const [source, setSource] = useState(data);
  const [rows, setRows] = useState<Webhook[]>(data?.webhooks ?? []);
  if (data !== source) {
    setSource(data);
    setRows(data?.webhooks ?? []);
  }

  return {
    rows,
    replace: (webhook) => setRows((list) => list.map((row) => (row.id === webhook.id ? webhook : row))),
    remove: (id) => setRows((list) => list.filter((row) => row.id !== id)),
    prepend: (webhook) => setRows((list) => [webhook, ...list.filter((row) => row.id !== webhook.id)]),
  };
}
