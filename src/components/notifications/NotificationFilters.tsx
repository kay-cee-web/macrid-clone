"use client";

import { FilterChips } from "@/components/ui/FilterChips";
import { BELL_GROUPS } from "@/data/notifications";
import { cn } from "@/lib/cn";
import type { FeedFilters, FeedTab } from "@/lib/notifications/feed";

const TABS: { value: FeedTab; label: string }[] = [
  { value: "all", label: "All" },
  { value: "unread", label: "Unread" },
];

type NotificationFiltersProps = {
  filters: FeedFilters;
  onTab: (tab: FeedTab) => void;
  onGroup: (group: string) => void;
};

/**
 * All / Unread, then one chip per group (`group=` on the server). Two tabs
 * never need to scroll, so the row has no overflow: its line is an inset
 * shadow and each tab's 2px underline covers it with no negative margin. The
 * chips fold whatever doesn't fit the panel into a "More" menu.
 */
export function NotificationFilters({ filters, onTab, onGroup }: NotificationFiltersProps) {
  return (
    <div className="shrink-0 border-b border-line">
      <div role="tablist" aria-label="Show" className="flex gap-4 px-4 shadow-[inset_0_-1px_0_var(--line)]">
        {TABS.map((tab) => {
          const active = tab.value === filters.tab;
          return (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onTab(tab.value)}
              className={cn(
                "border-b-2 py-2 text-sm transition-colors",
                active ? "border-ink font-medium text-ink" : "border-transparent text-muted hover:text-ink",
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
      {/* Padding on a wrapper: the chips measure their own box, padding included, to decide what fits. */}
      <div className="px-4 py-1.5">
        <FilterChips label="Group" value={filters.group} items={BELL_GROUPS} onChange={onGroup} overflow />
      </div>
    </div>
  );
}
