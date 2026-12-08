"use client";

import { useState } from "react";
import { ChevronRight, History } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";
import { Markdown } from "@/components/ui/Markdown";
import { Pagination } from "@/components/ui/Pagination";
import { Pill } from "@/components/ui/Pill";
import { Skeleton } from "@/components/ui/Skeleton";
import { shiftStatus } from "@/data/employees";
import { useAsync } from "@/hooks/useAsync";
import { formatDateTime } from "@/lib/format";
import { fetchShifts } from "@/services/employees";

const seconds = (ms: number) => (ms >= 1000 ? `${Math.round(ms / 1000)} s` : `${ms} ms`);

/** Every shift, newest first: status, when, how long, whether the report reached you; opened, the report. */
export function ShiftHistory({ employeeId, refreshKey }: { employeeId: string; refreshKey: number }) {
  const [page, setPage] = useState(1);
  const shifts = useAsync(() => fetchShifts(employeeId, page), [employeeId, page, refreshKey], "Could not load the shifts");
  const items = shifts.data?.items ?? [];

  if (shifts.status === "error") return <p className="text-sm text-bad">{shifts.error}</p>;
  if (!shifts.data) return <Skeleton className="h-32 rounded-[14px]" />;
  if (!items.length) return <EmptyState icon={<History />} title="No shifts yet" />;

  return (
    <div className="grid gap-3">
      <ul className="divide-y divide-line overflow-hidden rounded-[14px] border border-line bg-surface">
        {items.map((shift) => {
          const status = shiftStatus(shift.status);
          return (
            <li key={shift.id}>
              <details className="group">
                <summary className="flex list-none flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3 transition-colors hover:bg-raised/60 [&::-webkit-details-marker]:hidden">
                  <ChevronRight aria-hidden className="size-4 shrink-0 text-faint transition-transform group-open:rotate-90" />
                  <span className="min-w-0 flex-1 text-sm text-ink">{formatDateTime(shift.createdAt) || `Shift ${shift.id}`}</span>
                  <span className="font-mono text-xs text-faint">
                    {seconds(shift.ms)}{shift.delivered ? " · sent to you" : ""}
                  </span>
                  <Pill tone={status.tone} dot>{status.label}</Pill>
                </summary>
                <div className="grid gap-2 px-4 pb-4 sm:pl-11">
                  {shift.error && <p className="text-sm text-bad">{shift.error}</p>}
                  {shift.report ? <Markdown>{shift.report}</Markdown> : !shift.error && <p className="text-sm text-muted">No report.</p>}
                </div>
              </details>
            </li>
          );
        })}
      </ul>
      <Pagination page={page} pageCount={shifts.data.lastPage} onPage={setPage} label="Shift pages" className="justify-self-center" />
    </div>
  );
}
