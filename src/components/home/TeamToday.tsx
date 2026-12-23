"use client";

import { StatGrid, type Stat } from "@/components/ui/StatGrid";
import { useAgents } from "@/hooks/useAgents";
import { useDayPart } from "@/hooks/useGreeting";
import type { Agent } from "@/types/agent";
import type { BriefingPulse } from "@/types/briefing";

/** Briefing's counts after the agents tile; the grid holds four. */
const PULSE_TILES = 3;

const capitalise = (text: string) => text.replace(/^\w/, (c) => c.toUpperCase());

/** How many agents run something on their own (a routine, a schedule, a flow), out of all of them. */
function agentsTile(agents: Agent[]): Stat {
  const running = agents.filter((agent) => agent.ongoing.count > 0).length;
  return {
    label: "Agents on a routine",
    value: `${running.toLocaleString()}/${agents.length.toLocaleString()}`,
    note: running ? "Running on their own" : "None run on their own yet",
  };
}

type TeamTodayProps = {
  /** Briefing's counts with the API's own labels; null while it loads. */
  pulse: BriefingPulse[] | null;
  /** The briefing couldn't be read: show the agents tile alone rather than skeletons forever. */
  pulseFailed: boolean;
};

/**
 * "Your team today": real numbers only — the agents with a routine on (from the
 * agents list) and Briefing's own counts (meetings today, new customers, open
 * deals…). No route reports work handled, value or hours saved, so nothing
 * here claims them.
 */
export function TeamToday({ pulse, pulseFailed }: TeamTodayProps) {
  const { agents, status } = useAgents();
  const part = useDayPart();
  const counts = pulse ?? (pulseFailed ? [] : null);
  const ready = status === "ready" && counts !== null;
  const stats: Stat[] | null = ready
    ? [
        agentsTile(agents),
        ...counts.slice(0, PULSE_TILES).map((count) => ({ label: capitalise(count.label), value: count.value.toLocaleString() })),
      ]
    : null;

  return (
    <section id="team-today" aria-labelledby="team-today-title" className="grid scroll-mt-6 gap-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 id="team-today-title" className="text-xl font-semibold tracking-tight">
          Your team today
        </h2>
        {/* The viewer's own date, so it's drawn after mount like the greeting. */}
        {part && (
          <p className="text-sm text-muted">
            {new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}
          </p>
        )}
      </div>
      <StatGrid stats={stats} className="rounded-[18px]" />
    </section>
  );
}
