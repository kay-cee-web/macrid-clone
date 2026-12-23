"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search, SearchX } from "lucide-react";
import { CATEGORIES, ideasFor } from "@/data/ideas";
import { WorkspaceConnectorFlows } from "@/components/plugins/ConnectorFlows";
import { Button } from "@/components/ui/Button";
import { buttonStyles } from "@/components/ui/button-styles";
import { DropdownSelect } from "@/components/ui/DropdownSelect";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { TileGrid } from "@/components/ui/TileGrid";
import { RoleCard } from "@/components/roles/RoleCard";
import { ideaMatches, roleMatches, searchTerm } from "@/lib/ideas/search";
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
  /** Show only this many tiles, with a "View all" link to `moreHref` when there are more. */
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

/** Standing tasks as template tiles, narrowed by a category dropdown and a search. */
export function IdeaBrowser({
  onPick, heading = "Start from a standing task", action = "Start", limit, moreHref, disabled, roles = [], onSetUp, onConnected,
}: IdeaBrowserProps) {
  const headingId = useId();
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const term = searchTerm(query);
  const ideas = ideasFor(filter === "all" ? null : filter).filter((idea) => ideaMatches(idea, term));
  // Custom's category is no filter of ours, so it shows under All only.
  const shownRoles = onSetUp
    ? roles.filter((role) => (filter === "all" || role.category === filter) && roleMatches(role, term))
    : [];
  const total = ideas.length + shownRoles.length;
  const ready = ideas.filter((idea) => idea.ready).length + shownRoles.filter((role) => role.ready === "ready").length;
  const shown = limit ? ideas.slice(0, limit) : ideas;
  const more = moreHref && shown.length < ideas.length;

  const clear = () => {
    setQuery("");
    setFilter("all");
  };

  return (
    <section aria-labelledby={heading ? headingId : undefined} aria-label={heading ? undefined : "Workflows"} className="grid gap-6">
      {heading && (
        <h2 id={headingId} className="text-xl font-medium">
          {heading}
        </h2>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <DropdownSelect
          label="Category"
          value={filter}
          onChange={setFilter}
          options={[{ value: "all", label: "All categories" }, ...CATEGORIES.map((c) => ({ value: c, label: c }))]}
          className="w-52"
        />
        <span className="text-sm text-muted">
          {ready} of {total} ready today
        </span>
        <label htmlFor="workflow-search" className="sr-only">
          Search workflows
        </label>
        <Input
          id="workflow-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search workflows…"
          leading={<Search />}
          className="h-10 w-full rounded-lg border-transparent bg-raised sm:ml-auto sm:w-80"
        />
      </div>

      {total === 0 ? (
        <EmptyState
          icon={<SearchX />}
          title="No workflows match"
          description={term ? `Nothing matches “${query.trim()}”. Try a different word.` : "No workflows in this category yet."}
          action={<Button variant="secondary" onClick={clear}>Clear filters</Button>}
        />
      ) : (
        // The cards' logos connect and disconnect in place; this holds their dialogs.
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
      )}

      {more && (
        <Link href={moreHref} className={buttonStyles({ variant: "secondary", size: "lg", className: "justify-self-center" })}>
          View all {ideas.length} workflows
          <ArrowRight className="size-4" />
        </Link>
      )}
    </section>
  );
}
