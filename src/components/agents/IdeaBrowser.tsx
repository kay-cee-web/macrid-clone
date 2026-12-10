"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CATEGORIES, ideasFor } from "@/data/ideas";
import { WorkspaceConnectorFlows } from "@/components/plugins/ConnectorFlows";
import { buttonStyles } from "@/components/ui/button-styles";
import { FilterChips } from "@/components/ui/FilterChips";
import { TileGrid } from "@/components/ui/TileGrid";
import { RoleCard } from "@/components/roles/RoleCard";
import type { Idea, IdeaCategory } from "@/types/idea";
import type { WorkbenchRole } from "@/types/workbenchRole";
import { IdeaCard } from "./IdeaCard";

type Filter = "all" | IdeaCategory;

type IdeaBrowserProps = {
  onPick: (idea: Idea) => void;
  /** null when the page already has a heading of its own (the workbench). */
  heading?: string | null;
  /** The label on each card's button. */
  action?: string;
  /** Show only this many tiles (home), with a "View all" link to `moreHref` when there are more. */
  limit?: number;
  moreHref?: string;
  /** While a picked task is being turned into an agent. */
  disabled?: boolean;
  /** Workbench role cards (handoff v2), shown first and filtered by the same categories. */
  roles?: WorkbenchRole[];
  onSetUp?: (role: WorkbenchRole) => void;
  /** After a card connected something: role cards read their `missing` again. */
  onConnected?: () => void;
};

/** Standing tasks as template tiles, filtered by category. */
export function IdeaBrowser({
  onPick, heading = "Start from a standing task", action = "Start", limit, moreHref, disabled, roles = [], onSetUp, onConnected,
}: IdeaBrowserProps) {
  const headingId = useId();
  const [filter, setFilter] = useState<Filter>("all");
  const ideas = ideasFor(filter === "all" ? null : filter);
  // Custom's category is no filter of ours, so it shows under All only.
  const shownRoles = onSetUp ? roles.filter((role) => filter === "all" || role.category === filter) : [];
  const total = ideas.length + shownRoles.length;
  const ready = ideas.filter((idea) => idea.ready).length + shownRoles.filter((role) => role.ready === "ready").length;
  const shown = limit ? ideas.slice(0, limit) : ideas;
  const more = moreHref && shown.length < ideas.length;

  return (
    <section aria-labelledby={heading ? headingId : undefined} aria-label={heading ? undefined : "Workflows"} className="grid gap-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        {heading && (
          <h2 id={headingId} className="text-xl font-medium">
            {heading}
          </h2>
        )}
        <span className="ml-auto text-sm text-muted">
          {ready} of {total} ready today
        </span>
      </div>

      <FilterChips
        label="Task categories"
        value={filter}
        onChange={setFilter}
        items={[{ value: "all", label: "All" }, ...CATEGORIES.map((c) => ({ value: c, label: c }))]}
      />

      <div role="tabpanel" aria-label={filter === "all" ? "All tasks" : filter}>
        {/* The cards' logos connect and disconnect in place; this holds their dialogs. */}
        <WorkspaceConnectorFlows onChanged={onConnected}>
          <TileGrid>
            {shownRoles.map((role) => (
              <RoleCard key={`role-${role.role}`} role={role} onSetUp={() => onSetUp?.(role)} disabled={disabled} />
            ))}
            {shown.map((idea) => (
              <IdeaCard
                key={`${idea.category}-${idea.title}`}
                idea={idea}
                variant="cover"
                onPick={onPick}
                action={action}
                disabled={disabled}
              />
            ))}
          </TileGrid>
        </WorkspaceConnectorFlows>
      </div>

      {more && (
        <Link href={moreHref} className={buttonStyles({ variant: "secondary", size: "lg", className: "justify-self-center" })}>
          View all {ideas.length} workflows
          <ArrowRight className="size-4" />
        </Link>
      )}
    </section>
  );
}
