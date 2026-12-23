"use client";

import { Check, Minus } from "lucide-react";
import { Checkbox } from "@/components/ui/Checkbox";
import type { WebhookEvent } from "@/types/webhook";

type EventGroupSectionProps = {
  /** The section's heading, as the server words it. */
  group: string;
  events: WebhookEvent[];
  /** Every ticked name, across all groups. */
  ticked: Set<string>;
  onToggle: (name: string, on: boolean) => void;
  onToggleAll: (names: string[], on: boolean) => void;
};

/**
 * One picker section (Payments, Customers…): a "Select all" box that ticks the
 * whole group — part-ticked shows as a dash — and one box per event with its
 * label and, in small mono, its name.
 */
export function EventGroupSection({ group, events, ticked, onToggle, onToggleAll }: EventGroupSectionProps) {
  const names = events.map((event) => event.name);
  const count = names.filter((name) => ticked.has(name)).length;
  const slug = group.toLowerCase().replace(/[^a-z0-9]+/g, "-");

  return (
    <section aria-label={group} className="grid gap-3 rounded-xl border border-line p-3">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-sm font-medium text-ink">{group}</h3>
        <SelectAll
          id={`webhook-group-${slug}`}
          group={group}
          state={count === 0 ? "none" : count === names.length ? "all" : "some"}
          onChange={(on) => onToggleAll(names, on)}
        />
      </div>
      <div className="grid gap-x-4 gap-y-2.5 sm:grid-cols-2">
        {events.map((event) => (
          <Checkbox
            key={event.name}
            id={`webhook-event-${event.name}`}
            checked={ticked.has(event.name)}
            onChange={(change) => onToggle(event.name, change.target.checked)}
            label={
              <span className="grid gap-0.5">
                <span className="text-ink">{event.label}</span>
                <span className="font-mono text-xs text-faint">{event.name}</span>
              </span>
            }
          />
        ))}
      </div>
    </section>
  );
}

type SelectAllProps = { id: string; group: string; state: "all" | "some" | "none"; onChange: (on: boolean) => void };

/**
 * A tri-state box, drawn like `ui/Checkbox`. The native `indeterminate` flag is
 * set through the ref (there's no attribute for it), which also tells screen
 * readers the group is part-ticked. Clicking a dash ticks the whole group.
 */
function SelectAll({ id, group, state, onChange }: SelectAllProps) {
  return (
    <label htmlFor={id} className="flex items-center gap-2 text-xs text-muted">
      <span className="relative grid size-4 shrink-0 place-items-center">
        <input
          id={id}
          type="checkbox"
          checked={state === "all"}
          ref={(input) => {
            if (input) input.indeterminate = state === "some";
          }}
          onChange={(change) => onChange(change.target.checked)}
          className="peer size-4 appearance-none rounded-[5px] border border-line bg-surface transition-colors checked:border-accent checked:bg-accent indeterminate:border-accent indeterminate:bg-accent"
        />
        <Check aria-hidden strokeWidth={3} className="pointer-events-none absolute size-3 text-accent-ink opacity-0 peer-checked:opacity-100" />
        <Minus aria-hidden strokeWidth={3} className="pointer-events-none absolute size-3 text-accent-ink opacity-0 peer-indeterminate:opacity-100" />
      </span>
      Select all<span className="sr-only"> {group}</span>
    </label>
  );
}
