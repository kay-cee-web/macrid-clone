"use client";

import { useState } from "react";
import Link from "next/link";
import { CalendarClock, CalendarSync, Pause, Play, Power, Sunrise, Trash2 } from "lucide-react";
import { FilterChips } from "@/components/ui/FilterChips";
import type { Column } from "@/components/ui/DataTable";
import { IconButton } from "@/components/ui/IconButton";
import { Pill } from "@/components/ui/Pill";
import { Spinner } from "@/components/ui/Spinner";
import { automationStatus } from "@/data/autopilot";
import { SCHEDULE_CAPTION, SCHEDULE_FILTERS } from "@/data/schedules";
import { useAsync } from "@/hooks/useAsync";
import { useScheduleActions } from "@/hooks/useScheduleActions";
import { formatDateTime } from "@/lib/format";
import { scheduleKey } from "@/lib/schedules/normalize";
import { fetchSchedules } from "@/services/schedules";
import type { Schedule } from "@/types/schedule";
import { AskAgent, type AgentPrompt } from "./AskAgent";
import { Blank, TextCell } from "./cells";
import { RecordsSection } from "./RecordsSection";
import { RecordsView } from "./RecordsView";

const PROMPTS: AgentPrompt[] = [
  { label: "A morning brief", hint: "Every weekday at 7:00", Icon: Sunrise, task: "Set up a recurring task: every weekday at 7am, brief me on new customers, replies and today's appointments." },
  { label: "A Monday report", hint: "Every Monday at 9:00", Icon: CalendarSync, task: "Set up a recurring task: every Monday at 9am, report last week's campaigns, replies and new customers." },
];

/**
 * Records › Schedules (handoff v2): one table of everything that runs on its
 * own across all agents — role routines, scheduled prompts, step-by-step
 * automations and scheduled tasks — from `GET /schedules`. Pause, resume, run
 * and delete are the same calls the agent's Workflows tab makes.
 */
export function SchedulesView() {
  const list = useAsync(fetchSchedules, [], "Could not load your schedules");
  const actions = useScheduleActions(list.reload);
  const [filter, setFilter] = useState("");
  const rows = { ...list, data: list.data?.filter((row) => !filter || actions.statusOf(row) === filter) ?? null };

  const columns: Column<Schedule>[] = [
    {
      key: "name",
      header: "Name",
      cell: (row) => (
        <div className="grid min-w-0 gap-0.5">
          <span className="truncate text-ink">{row.name}</span>
          {row.lastError && <span className="line-clamp-2 text-xs text-bad">{row.lastError}</span>}
        </div>
      ),
    },
    {
      key: "agent",
      header: "Agent",
      cell: (row) =>
        row.agentId ? (
          <Link href={`/agents/${encodeURIComponent(row.agentId)}/workflows`} className="text-ink hover:text-accent hover:underline">
            {row.agentName || "Open agent"}
          </Link>
        ) : (
          <Blank />
        ),
    },
    { key: "when", header: "When", cell: (row) => (row.when ? <TextCell value={row.when} /> : <Blank />) },
    { key: "next", header: "Next run", wide: true, cell: (row) => <TextCell value={formatDateTime(row.nextRunAt) || "—"} muted /> },
    {
      key: "status",
      header: "Status",
      cell: (row) => {
        const pill = automationStatus(actions.statusOf(row));
        return <Pill tone={pill.tone} dot>{pill.label}</Pill>;
      },
    },
    { key: "actions", header: "Actions", hideHeader: true, className: "w-px", cell: (row) => <RowButtons row={row} actions={actions} /> },
  ];

  return (
    <div className="grid gap-10">
      <RecordsSection title="Schedules" description={`Everything your agents run on their own, in your time zone. ${SCHEDULE_CAPTION}`}>
        <RecordsView
          noun="schedules"
          rows={rows}
          columns={columns}
          rowKey={scheduleKey}
          matches={(row, q) => [row.name, row.agentName, row.when].some((text) => text.toLowerCase().includes(q))}
          searchPlaceholder="Search by name, agent or time"
          toolbar={<FilterChips label="Filter schedules" value={filter} items={SCHEDULE_FILTERS} onChange={setFilter} variant="outline" />}
          empty={{
            icon: <CalendarClock />,
            title: filter ? `Nothing ${SCHEDULE_FILTERS.find((f) => f.value === filter)?.label.toLowerCase()}` : "Nothing scheduled yet",
            description: "Ask an agent for something it should do every day, every week or when something happens.",
          }}
        />
      </RecordsSection>

      <RecordsSection title="Schedule something new" description="A new agent takes the task and sets the schedule up itself.">
        <AskAgent label="Start a schedule" prompts={PROMPTS} />
      </RecordsSection>
      {actions.dialogs}
    </div>
  );
}

/** The row's own buttons, from its `actions`: pause or turn on, run now, delete. */
function RowButtons({ row, actions }: { row: Schedule; actions: ReturnType<typeof useScheduleActions> }) {
  const on = actions.statusOf(row) === "active";
  const switchable = row.actions.includes("pause") || row.actions.includes("resume");
  const running = actions.running === scheduleKey(row);
  return (
    <div className="flex justify-end gap-1">
      {switchable && (
        <IconButton size="sm" label={on ? `Pause ${row.name}` : `Turn ${row.name} on`} onClick={() => actions.toggle(row, !on)}>
          {on ? <Pause /> : <Power />}
        </IconButton>
      )}
      {row.actions.includes("run") && (
        <IconButton size="sm" label={`Run ${row.name} now`} disabled={Boolean(actions.running)} onClick={() => actions.run(row)}>
          {running ? <Spinner className="size-3.5" /> : <Play />}
        </IconButton>
      )}
      {row.actions.includes("delete") && (
        <IconButton size="sm" label={`Delete ${row.name}`} onClick={() => actions.remove(row)} className="hover:bg-bad-soft hover:text-bad">
          <Trash2 />
        </IconButton>
      )}
    </div>
  );
}
