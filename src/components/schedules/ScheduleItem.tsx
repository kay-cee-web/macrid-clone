"use client";

import { CalendarClock, ListOrdered, Play, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";
import { Pill } from "@/components/ui/Pill";
import { Switch } from "@/components/ui/Switch";
import { automationStatus } from "@/data/autopilot";
import { deliverWords, kindWords } from "@/data/schedules";
import { formatDateTime } from "@/lib/format";
import type { Schedule } from "@/types/schedule";
import { ScheduleFold } from "./ScheduleFold";

type ScheduleItemProps = {
  row: Schedule;
  /** The status to show: the row's, or the one the switch just moved it to. */
  status: string;
  running: boolean;
  onToggle: (on: boolean) => void;
  onRun: () => void;
  onRemove: () => void;
};

/**
 * One thing an agent runs on its own, on its Workflows tab (handoff v2): icon,
 * name, `when`, next run, status pill, Run now, on/off and delete, then the
 * "Steps and history" fold. A `last_error` is a red line under the name.
 */
export function ScheduleItem({ row, status, running, onToggle, onRun, onRemove }: ScheduleItemProps) {
  const pill = automationStatus(status);
  const Icon = row.kind === "flow" ? ListOrdered : CalendarClock;
  const next = formatDateTime(row.nextRunAt);
  const reports = deliverWords(row.deliverTo);
  const switchable = row.actions.includes("pause") || row.actions.includes("resume");

  return (
    <li className="overflow-hidden rounded-[14px] border border-line bg-surface">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3 p-4">
        <span title={kindWords(row.kind)} className="grid size-10 shrink-0 place-items-center rounded-[10px] bg-accent-soft text-accent">
          <Icon aria-hidden className="size-5" />
          <span className="sr-only">{kindWords(row.kind)}</span>
        </span>
        <div className="grid min-w-0 flex-1 basis-56 gap-0.5">
          <p className="truncate text-sm font-medium text-ink">{row.name}</p>
          <p className="truncate text-xs text-muted">
            {row.when || "No schedule"}
            {next && status === "active" && <span className="text-faint"> · next {next}</span>}
          </p>
          {reports && <p className="text-xs text-faint">{reports}</p>}
          {row.lastError && <p className="text-xs text-bad">{row.lastError}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Pill tone={pill.tone} dot>
            {pill.label}
          </Pill>
          {row.actions.includes("run") && (
            <Button variant="secondary" size="sm" icon={<Play className="size-3.5" />} loading={running} onClick={onRun}>
              Run now
            </Button>
          )}
          {switchable && (
            <Switch id={`schedule-${row.kind}-${row.id}`} label={`${row.name} on`} checked={status === "active"} onChange={onToggle} />
          )}
          {row.actions.includes("delete") && (
            <IconButton size="sm" label={`Delete ${row.name}`} onClick={onRemove} className="hover:bg-bad-soft hover:text-bad">
              <Trash2 />
            </IconButton>
          )}
        </div>
      </div>
      <ScheduleFold row={row} />
    </li>
  );
}
