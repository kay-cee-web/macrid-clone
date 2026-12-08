import { Check } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { NEEDS, scheduleWords } from "@/data/employees";
import { cn } from "@/lib/cn";
import type { EmployeeRole } from "@/types/employee";
import { MissingNeeds } from "./MissingNeeds";

/**
 * One role to hire: what it does, three outcomes, what it works in, and its
 * usual shifts. "Anything else" has a dashed border: its duties are the job.
 */
export function RoleCard({ role, onHire }: { role: EmployeeRole; onHire: () => void }) {
  return (
    <li className={cn("grid content-start gap-3 rounded-[14px] border bg-surface p-4", role.needsDuties ? "border-dashed border-faint" : "border-line")}>
      <div className="grid gap-0.5">
        <span className="text-sm font-medium text-ink">{role.label}</span>
        <span className="text-sm text-muted">{role.about}</span>
      </div>
      {role.outcomes.length > 0 && (
        <ul className="grid gap-1">
          {role.outcomes.map((outcome) => (
            <li key={outcome} className="flex items-start gap-2 text-xs text-ink">
              <Check className="mt-0.5 size-3.5 shrink-0 text-good" aria-hidden />
              {outcome}
            </li>
          ))}
        </ul>
      )}
      <div className="flex flex-wrap items-center gap-2 text-xs text-faint">
        {role.needs.map((need) => {
          const info = NEEDS[need];
          if (!info) return <span key={need}>{need}</span>;
          return (
            <span key={need} title={`Works in ${info.label.toLowerCase()}`} className="inline-flex items-center gap-1">
              <info.Icon className="size-3.5" aria-hidden />
              {info.label}
            </span>
          );
        })}
        <span className="font-mono">{scheduleWords(role.defaultSchedule)}</span>
      </div>
      <MissingNeeds needs={role.needs} missing={role.missing} />
      <Button size="sm" variant={role.missing.length ? "secondary" : "primary"} onClick={onHire} className="mt-auto w-fit">
        Hire {role.defaultName || role.label}
      </Button>
    </li>
  );
}
