"use client";

import { Input } from "@/components/ui/Input";
import { DAYS } from "@/data/employees";
import { cn } from "@/lib/cn";
import type { EmployeeSchedule } from "@/types/employee";

type ScheduleFieldProps = {
  id: string;
  value: EmployeeSchedule;
  onChange: (next: EmployeeSchedule) => void;
  error?: string;
};

const pad = (n: number) => String(n).padStart(2, "0");

/** Shift days as Mon–Sun chips and a start time, in the owner's own time zone. */
export function ScheduleField({ id, value, onChange, error }: ScheduleFieldProps) {
  const toggle = (day: number) => {
    const days = value.days.includes(day) ? value.days.filter((d) => d !== day) : [...value.days, day].sort((a, b) => a - b);
    onChange({ ...value, days });
  };

  return (
    <fieldset className="grid gap-2">
      <legend className="pb-1 text-sm font-medium text-ink">Shifts</legend>
      <div className="flex flex-wrap items-center gap-1.5">
        {DAYS.map((day) => {
          const on = value.days.includes(day.value);
          return (
            <button
              key={day.value}
              type="button"
              aria-pressed={on}
              onClick={() => toggle(day.value)}
              className={cn(
                "h-9 w-12 rounded-lg text-sm transition-colors",
                on ? "bg-ink font-medium text-ground" : "bg-raised/80 text-muted hover:bg-raised hover:text-ink",
              )}
            >
              {day.short}
            </button>
          );
        })}
        <label htmlFor={`${id}-time`} className="sr-only">Start time</label>
        <Input
          id={`${id}-time`}
          type="time"
          value={`${pad(value.hour)}:${pad(value.minute)}`}
          onChange={(e) => {
            const [hour, minute] = e.target.value.split(":").map(Number);
            if (Number.isFinite(hour) && Number.isFinite(minute)) onChange({ ...value, hour, minute });
          }}
          className="ml-1 h-9 w-32"
        />
      </div>
      {error ? <p className="text-xs text-bad">{error}</p> : <p className="text-xs text-muted">In your own time zone.</p>}
    </fieldset>
  );
}
