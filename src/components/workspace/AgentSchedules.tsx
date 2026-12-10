"use client";

import Link from "next/link";
import { CalendarClock, MessageSquare } from "lucide-react";
import { ScheduleItem } from "@/components/schedules/ScheduleItem";
import { Button } from "@/components/ui/Button";
import { buttonStyles } from "@/components/ui/button-styles";
import { Skeleton } from "@/components/ui/Skeleton";
import { SCHEDULE_CAPTION } from "@/data/schedules";
import { useAsync } from "@/hooks/useAsync";
import { useScheduleActions } from "@/hooks/useScheduleActions";
import { scheduleKey } from "@/lib/schedules/normalize";
import { fetchAgentSchedules } from "@/services/schedules";

/**
 * Everything this agent runs on its own (handoff v2): role routines, scheduled
 * prompts and the step-by-step automations it built in chat, newest first. The
 * user controls them here; to change what one does, they tell the agent in
 * chat — there is no edit form.
 */
export function AgentSchedules({ agentId, agentName }: { agentId: string; agentName: string }) {
  const list = useAsync(() => fetchAgentSchedules(agentId), [agentId], "Could not load what this agent runs");
  const actions = useScheduleActions(list.reload);
  const rows = list.data ?? [];

  return (
    <section className="grid gap-4" aria-labelledby="agent-schedules">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="grid gap-0.5">
          <h3 id="agent-schedules" className="font-sans text-base font-semibold tracking-normal">
            Runs on its own
          </h3>
          <p className="text-sm text-muted">{SCHEDULE_CAPTION}</p>
        </div>
        <Link href={`/agents/${encodeURIComponent(agentId)}`} className={buttonStyles({ variant: "secondary", size: "sm" })}>
          <MessageSquare className="size-3.5" aria-hidden />
          Tell {agentName} what to change
        </Link>
      </div>

      {list.status === "loading" ? (
        <div className="grid gap-3">
          <Skeleton className="h-20 rounded-[14px]" />
          <Skeleton className="h-20 rounded-[14px]" />
        </div>
      ) : list.status === "error" && !list.data ? (
        <p className="flex flex-wrap items-center gap-2 text-sm text-bad">
          {list.error}
          <Button size="sm" variant="ghost" onClick={list.reload}>
            Try again
          </Button>
        </p>
      ) : rows.length === 0 ? (
        <p className="flex items-center gap-2 rounded-[14px] border border-dashed border-line px-4 py-5 text-sm text-muted">
          <CalendarClock className="size-4 shrink-0" aria-hidden />
          Nothing yet. Ask {agentName} in chat for something it should do every day, every week or when something happens.
        </p>
      ) : (
        <ul className="grid gap-3">
          {rows.map((row) => (
            <ScheduleItem
              key={scheduleKey(row)}
              row={row}
              status={actions.statusOf(row)}
              running={actions.running === scheduleKey(row)}
              onToggle={(on) => actions.toggle(row, on)}
              onRun={() => actions.run(row)}
              onRemove={() => actions.remove(row)}
            />
          ))}
        </ul>
      )}
      {actions.dialogs}
    </section>
  );
}
