"use client";

import { StatGrid, type Stat } from "@/components/ui/StatGrid";
import { useAsync } from "@/hooks/useAsync";
import { fetchInboxStats } from "@/services/inbox";
import type { InboxStats } from "@/types/inbox";

const DAYS = 7;

const toStats = (stats: InboxStats): Stat[] => [
  { label: "Sorted", value: stats.sorted.toLocaleString() },
  { label: "Drafted", value: stats.drafted.toLocaleString() },
  {
    label: "Sent",
    value: stats.sent.toLocaleString(),
    note: stats.autoSent ? `${stats.autoSent.toLocaleString()} on its own` : undefined,
  },
  { label: "Waiting on you", value: stats.waiting.toLocaleString() },
  { label: "Minutes saved", value: stats.minutesSaved.toLocaleString() },
];

/**
 * The last week at a glance. Five tiles: two to a row on phones, where the
 * fifth spans the row rather than leaving a hole in the grid.
 */
export function InboxStatsCard({ refreshKey }: { refreshKey: number }) {
  const stats = useAsync(() => fetchInboxStats(DAYS), [refreshKey], "Could not load the inbox numbers");

  if (stats.status === "error") return <p className="text-sm text-muted">{stats.error}</p>;

  return (
    <section aria-label={`Last ${DAYS} days`} className="grid gap-2">
      <h2 className="text-xs text-muted">Last {DAYS} days</h2>
      <StatGrid
        stats={stats.data ? toStats(stats.data) : null}
        skeletons={5}
        className="lg:grid-cols-5 [&>div:last-child]:col-span-2 lg:[&>div:last-child]:col-span-1"
      />
    </section>
  );
}
