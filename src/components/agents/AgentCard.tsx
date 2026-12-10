"use client";

import Link from "next/link";
import { Pill } from "@/components/ui/Pill";
import { runsWords } from "@/data/schedules";
import { categoryOf } from "@/lib/agents/category";
import { cn } from "@/lib/cn";
import { timeAgo } from "@/lib/format";
import type { Agent } from "@/types/agent";
import type { IdeaCategory } from "@/types/idea";
import { AgentActionsMenu, type AgentDialog } from "./AgentActionsMenu";
import { AgentIcon } from "./AgentIcon";
import { FavoriteButton } from "./FavoriteButton";

/** The star and the menu, above the card's stretched name link. */
const ACTIONS = "relative z-10 flex shrink-0 items-center gap-0.5";
/** Revealed on hover or focus; always shown where there's no pointer to hover with. */
const ON_HOVER = "transition-opacity can-hover:opacity-0 can-hover:group-hover:opacity-100 can-hover:focus-within:opacity-100";

type AgentCardProps = {
  agent: Agent;
  layout: "grid" | "list";
  onDialog: (dialog: AgentDialog) => void;
  /** The hub's own placement (a role agent's role decides it); inferred from the brief otherwise. */
  category?: IdeaCategory;
};

/** A role agent's label, small, beside its name (handoff v2). */
function RoleTag({ agent }: { agent: Agent }) {
  if (!agent.roleLabel) return null;
  return <Pill className="shrink-0 text-xs">{agent.roleLabel}</Pill>;
}

function StatusPills({ agent }: { agent: Agent }) {
  return (
    <>
      {!agent.isActive && <Pill>Inactive</Pill>}
      {!agent.sendingEnabled && (
        <Pill tone="warn" dot>
          Sending off
        </Pill>
      )}
    </>
  );
}

/** Stretches the name link over the whole card; the actions menu sits above it. */
function NameLink({ agent, rounded }: { agent: Agent; rounded: string }) {
  return (
    <Link
      href={`/agents/${agent.id}`}
      className={cn(
        "after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-accent",
        rounded,
      )}
    >
      {agent.name}
    </Link>
  );
}

/** The whole card opens the agent. */
export function AgentCard({ agent, layout, onDialog, category: placed }: AgentCardProps) {
  const edited = timeAgo(agent.updatedAt);
  const brief = agent.instructions.trim();
  const category = placed ?? categoryOf(agent);
  const runs = runsWords(agent.ongoing);
  const briefText = brief || "No instructions yet. Open the agent and tell it what to do.";

  if (layout === "list") {
    return (
      <article className="group relative flex items-center gap-4 bg-surface px-4 py-3 transition-colors hover:bg-raised">
        <AgentIcon category={category} className="size-9 [&_svg]:size-4" />
        <div className="grid min-w-0 flex-1">
          <h3 className="flex min-w-0 items-center gap-2 text-base font-medium">
            <span className="truncate">
              <NameLink agent={agent} rounded="focus-visible:after:ring-inset" />
            </span>
            <RoleTag agent={agent} />
          </h3>
          <span className="truncate text-xs text-faint">
            {runs && <span className="text-good">{runs} · </span>}
            {edited ? `Edited ${edited}` : "Never edited"}
          </span>
        </div>
        <p className="hidden min-w-0 flex-2 truncate text-sm text-muted md:block">{brief}</p>
        <div className="hidden shrink-0 gap-1.5 sm:flex">
          <StatusPills agent={agent} />
        </div>
        <div className={ACTIONS}>
          <FavoriteButton agent={agent} />
          <AgentActionsMenu agent={agent} onDialog={onDialog} />
        </div>
      </article>
    );
  }

  const flag = !agent.isActive ? "Inactive" : !agent.sendingEnabled ? "Sending off" : null;

  return (
    <article
      title={edited ? `Edited ${edited}` : undefined}
      className="group relative grid content-start gap-8 rounded-3xl border border-line bg-raised/40 p-6 backdrop-blur transition-[background-color,box-shadow] duration-200 hover:bg-raised/80 hover:shadow-float"
    >
      <div className="flex items-start justify-between gap-3">
        <AgentIcon category={category} />
        {/* The star keeps its place when starred; the menu waits for a hover. */}
        <div className={cn(ACTIONS, "-mr-2 -mt-2")}>
          <FavoriteButton agent={agent} />
          <AgentActionsMenu agent={agent} onDialog={onDialog} className={ON_HOVER} />
        </div>
      </div>

      <div className="grid gap-3">
        <h3 className="flex min-w-0 items-center gap-2 text-xl text-ink">
          <span className="truncate">
            <NameLink agent={agent} rounded="after:rounded-3xl" />
          </span>
          {flag && (
            <span title={flag} className={cn("size-2 shrink-0 rounded-full", agent.isActive ? "bg-warn" : "bg-faint")}>
              <span className="sr-only">{flag}</span>
            </span>
          )}
          <RoleTag agent={agent} />
        </h3>
        <p className={cn("line-clamp-2 min-h-13 text-base leading-relaxed", brief ? "text-muted" : "text-faint")}>
          {briefText}
        </p>
        {runs && <p className="truncate text-sm text-good">{runs}</p>}
      </div>
    </article>
  );
}
