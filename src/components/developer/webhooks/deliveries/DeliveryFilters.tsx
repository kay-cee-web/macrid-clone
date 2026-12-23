"use client";

import { RefreshCw } from "lucide-react";
import { FilterChips } from "@/components/ui/FilterChips";
import { IconButton } from "@/components/ui/IconButton";
import { Select } from "@/components/ui/Select";
import { cn } from "@/lib/cn";
import { STATUS_FILTERS, TEST_EVENT, eventGroups, type StatusFilter } from "@/lib/developer/deliveries";
import type { WebhookEvent } from "@/types/webhook";

type DeliveryFiltersProps = {
  status: StatusFilter;
  onStatus: (status: StatusFilter) => void;
  event: string;
  onEvent: (event: string) => void;
  /** The full list from GET /webhooks: the label shows, the name is the value. */
  events: WebhookEvent[];
  onRefresh: () => void;
  refreshing: boolean;
};

/** Status chips, an Event dropdown grouped like the picker, and Refresh (retries move on their own). */
export function DeliveryFilters({ status, onStatus, event, onEvent, events, onRefresh, refreshing }: DeliveryFiltersProps) {
  // Send test logs `webhook.test`, which the events list leaves out; add it unless the server ever sends it.
  const withTest = events.some((item) => item.name === TEST_EVENT.name) ? events : [...events, TEST_EVENT];
  const groups = eventGroups(withTest);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <FilterChips
        label="Status"
        variant="outline"
        value={status}
        items={STATUS_FILTERS.map((item) => ({ value: item.value, label: item.label }))}
        onChange={onStatus}
        className="min-w-0 max-w-full"
      />
      <label htmlFor="delivery-event" className="sr-only">
        Event
      </label>
      <Select id="delivery-event" className="w-full sm:w-64" value={event} onChange={(e) => onEvent(e.target.value)}>
        <option value="">All events</option>
        {groups.map(([group, items]) => (
          <optgroup key={group} label={group}>
            {items.map((item) => (
              <option key={item.name} value={item.name}>
                {item.label}
              </option>
            ))}
          </optgroup>
        ))}
      </Select>
      <IconButton label="Refresh" bordered onClick={onRefresh} disabled={refreshing} className="ml-auto size-10">
        <RefreshCw className={cn(refreshing && "animate-spin")} />
      </IconButton>
    </div>
  );
}
