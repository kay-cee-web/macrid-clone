"use client";

import { RotateCw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";
import { durationText } from "@/lib/developer/deliveries";
import { formatDateTime } from "@/lib/format";
import type { WebhookDelivery } from "@/types/webhook";
import { DeliveryResultPill } from "./DeliveryResultPill";

type DeliveryTableProps = {
  /** null while the first page loads (skeleton rows). */
  rows: WebhookDelivery[] | null;
  /** Dims the rows while another page or filter loads. */
  stale?: boolean;
  /** The id of the delivery being resent, "" when none. */
  resending: string;
  onOpen: (delivery: WebhookDelivery) => void;
  onResend: (delivery: WebhookDelivery) => void;
};

const CELL = "px-4 py-3 align-middle";
const HEAD = "py-2.5 font-mono text-xs font-normal uppercase tracking-[0.06em] text-muted";
const NARROW_HIDDEN = "hidden md:table-cell";
const SKELETON_ROWS = 6;

/**
 * The log's rows, drawn like `ui/DataTable` but opening in place: the Time
 * cell is a real button stretched over the row (the row is `relative`), and a
 * failed row's Resend sits above it at `z-10`. Nothing overhangs a row, so the
 * `overflow-x-auto` wrapper never grows a stray vertical scrollbar.
 */
export function DeliveryTable({ rows, stale, resending, onOpen, onResend }: DeliveryTableProps) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
      <table aria-label="Deliveries" aria-busy={rows === null || stale || undefined} className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-line bg-raised/50">
            <th scope="col" className={cn(CELL, HEAD)}>Time</th>
            <th scope="col" className={cn(CELL, HEAD)}>Event</th>
            <th scope="col" className={cn(CELL, HEAD)}>Result</th>
            <th scope="col" className={cn(CELL, HEAD, NARROW_HIDDEN, "text-right")}>Time taken</th>
            <th scope="col" className={cn(CELL, HEAD, "w-px")}>
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody className={cn("transition-opacity", stale && "opacity-60")}>
          {rows === null
            ? Array.from({ length: SKELETON_ROWS }, (_, index) => <SkeletonRow key={index} />)
            : rows.map((row) => (
                <tr key={row.id} className="relative border-b border-line transition-colors last:border-b-0 hover:bg-raised">
                  <td className={cn(CELL, "whitespace-nowrap")}>
                    <button
                      type="button"
                      onClick={() => onOpen(row)}
                      aria-label={`Open the ${row.event} delivery from ${formatDateTime(row.createdAt)}`}
                      className="text-left font-medium text-ink after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-accent"
                    >
                      {formatDateTime(row.createdAt) || "—"}
                    </button>
                  </td>
                  <td className={CELL}>
                    <code className="font-mono text-xs text-ink">{row.event}</code>
                  </td>
                  <td className={CELL}>
                    <DeliveryResultPill delivery={row} />
                  </td>
                  <td className={cn(CELL, NARROW_HIDDEN, "text-right font-mono text-xs tabular-nums text-muted")}>
                    {durationText(row.durationMs)}
                  </td>
                  <td className={cn(CELL, "text-right")}>
                    {row.status === "failed" && (
                      <Button
                        size="sm"
                        variant="secondary"
                        loading={resending === row.id}
                        disabled={Boolean(resending)}
                        iconRight={<RotateCw className="size-3.5" />}
                        onClick={() => onResend(row)}
                        className="relative z-10"
                      >
                        Resend
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
        </tbody>
      </table>
    </div>
  );
}

/** One loading row, cell for cell. */
function SkeletonRow() {
  return (
    <tr className="border-b border-line last:border-b-0">
      <td className={CELL}><Skeleton className="h-3.5 w-28" /></td>
      <td className={CELL}><Skeleton className="h-3.5 w-32" /></td>
      <td className={CELL}><Skeleton className="h-5 w-28 rounded-full" /></td>
      <td className={cn(CELL, NARROW_HIDDEN)}><Skeleton className="ml-auto h-3.5 w-12" /></td>
      <td className={CELL} />
    </tr>
  );
}
