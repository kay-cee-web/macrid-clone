"use client";

import { useState } from "react";
import Link from "next/link";
import { History } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { Pill } from "@/components/ui/Pill";
import { Skeleton } from "@/components/ui/Skeleton";
import { runHref, runStatus } from "@/data/autopilot";
import { useAsync } from "@/hooks/useAsync";
import { formatDateTime } from "@/lib/format";
import { fetchRuns } from "@/services/automationRuns";

/** Every real run, newest first (tests aren't listed); each opens its run page. */
export function RunsTab({ automationId, refreshKey }: { automationId: string; refreshKey: number }) {
  const [page, setPage] = useState(1);
  const runs = useAsync(() => fetchRuns(automationId, page), [automationId, page, refreshKey], "Could not load the runs");
  const items = runs.data?.items ?? [];

  if (runs.status === "error") return <p className="text-sm text-bad">{runs.error}</p>;
  if (!runs.data) return <Skeleton className="h-32 rounded-[14px]" />;
  if (!items.length) return <EmptyState icon={<History />} title="No runs yet" description="Runs show here once it's on and something starts it." />;

  return (
    <div className="grid gap-3">
      <ul className="divide-y divide-line overflow-hidden rounded-[14px] border border-line bg-surface">
        {items.map((run) => {
          const status = runStatus(run.status);
          const facts = [
            `${run.stepsDone.toLocaleString()} steps`,
            run.minutesSaved && `${run.minutesSaved.toLocaleString()} min saved`,
            run.valueUsd && `US$${run.valueUsd.toFixed(2)}`,
          ].filter(Boolean).join(" · ");
          return (
            <li key={run.id} className="relative flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 transition-colors hover:bg-raised/60">
              <Link href={runHref(run.id)} className="min-w-0 flex-1 basis-48 text-sm text-ink after:absolute after:inset-0">
                {formatDateTime(run.startedAt || run.createdAt) || `Run ${run.id}`}
              </Link>
              <span className="font-mono text-xs text-faint">{facts}</span>
              {run.error && <span className="w-full truncate text-xs text-bad">{run.error}</span>}
              <Pill tone={status.tone} dot>{status.label}</Pill>
            </li>
          );
        })}
      </ul>
      <Pagination page={page} pageCount={runs.data.lastPage} onPage={setPage} label="Run pages" className="justify-self-center" />
    </div>
  );
}
