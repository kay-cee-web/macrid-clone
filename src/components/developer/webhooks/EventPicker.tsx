"use client";

import { SwitchField } from "@/components/ui/SwitchField";
import { eventGroups } from "@/lib/developer/deliveries";
import type { WebhookEvent } from "@/types/webhook";
import { EventGroupSection } from "./EventGroupSection";

type EventPickerProps = {
  /** The full list from GET /webhooks — the picker is built from it, never from a fixed table. */
  events: WebhookEvent[];
  all: boolean;
  names: string[];
  error?: string;
  onAll: (all: boolean) => void;
  onNames: (names: string[]) => void;
};

/**
 * Which events a webhook gets. The All events switch sends `["*"]` and hides
 * the groups; off, there's one section per group in the server's order, and
 * the form sends the ticked names one by one. A group's Select all can span
 * several prefixes (Payments = payment.* + subscription.*), so `.*` shortcuts
 * stay with the public API and never come from here.
 */
export function EventPicker({ events, all, names, error, onAll, onNames }: EventPickerProps) {
  const ticked = new Set(names);

  function toggle(name: string, on: boolean) {
    onNames(on ? [...names, name] : names.filter((other) => other !== name));
  }

  function toggleAll(group: string[], on: boolean) {
    onNames(on ? [...new Set([...names, ...group])] : names.filter((name) => !group.includes(name)));
  }

  return (
    <div role="group" aria-labelledby="webhook-events-label" className="grid gap-3">
      <div className="flex items-baseline justify-between gap-3">
        <span id="webhook-events-label" className="text-sm font-medium text-ink">
          Events
        </span>
        {!all && names.length > 0 && <span className="font-mono text-xs text-muted">{names.length} selected</span>}
      </div>
      {error && (
        <p id="webhook-events-error" role="alert" className="text-xs text-bad">
          {error}
        </p>
      )}
      <SwitchField
        id="webhook-all-events"
        label="All events"
        checked={all}
        onChange={onAll}
        className="rounded-xl border border-line bg-raised px-3 py-2.5"
      />
      {!all &&
        eventGroups(events).map(([group, list]) => (
          <EventGroupSection key={group} group={group} events={list} ticked={ticked} onToggle={toggle} onToggleAll={toggleAll} />
        ))}
    </div>
  );
}
