"use client";

import { LayoutGrid, List, Search } from "lucide-react";
import { DropdownSelect } from "@/components/ui/DropdownSelect";
import { Input } from "@/components/ui/Input";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { SORT_OPTIONS, type AgentSort } from "@/lib/agents/sort";
import type { IdeaCategory } from "@/types/idea";

export type CatalogView = "grid" | "list";
export type CategoryFilter = "all" | IdeaCategory;

type AgentsToolbarProps = {
  query: string;
  onQuery: (query: string) => void;
  sort: AgentSort;
  onSort: (sort: AgentSort) => void;
  view: CatalogView;
  onView: (view: CatalogView) => void;
  category: CategoryFilter;
  onCategory: (category: CategoryFilter) => void;
  /** Categories that at least one agent falls in. */
  categories: IdeaCategory[];
};

/** Sort and category dropdowns; search and layout pushed to the far right. */
export function AgentsToolbar(props: AgentsToolbarProps) {
  const { query, onQuery, sort, onSort, view, onView, category, onCategory, categories } = props;

  return (
    <div className="flex flex-wrap items-center gap-3">
      <DropdownSelect
        label="Sort"
        value={sort}
        onChange={onSort}
        options={SORT_OPTIONS.map((option) => ({ value: option.id, label: option.label }))}
      />
      {categories.length > 1 && (
        <DropdownSelect
          label="Category"
          value={category}
          onChange={onCategory}
          options={[{ value: "all", label: "All categories" }, ...categories.map((c) => ({ value: c, label: c }))]}
          className="w-52"
        />
      )}

      <div className="flex min-w-0 flex-1 items-center justify-end gap-2">
        <label htmlFor="agent-search" className="sr-only">
          Search agents
        </label>
        <Input
          id="agent-search"
          type="search"
          value={query}
          onChange={(event) => onQuery(event.target.value)}
          placeholder="Search"
          leading={<Search />}
          className="h-10 w-full min-w-0 rounded-lg border-transparent bg-raised sm:w-80"
        />
        <SegmentedControl
          label="Layout"
          value={view}
          onChange={onView}
          options={[
            { value: "grid", label: "Grid view", icon: <LayoutGrid />, iconOnly: true },
            { value: "list", label: "List view", icon: <List />, iconOnly: true },
          ]}
        />
      </div>
    </div>
  );
}
