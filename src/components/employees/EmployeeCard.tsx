import Link from "next/link";
import { Switch } from "@/components/ui/Switch";
import { employeeHref, scheduleWords } from "@/data/employees";
import { formatDateTime } from "@/lib/format";
import type { Employee } from "@/types/employee";

type EmployeeCardProps = { employee: Employee; active: boolean; busy: boolean; onToggle: (on: boolean) => void };

/** One employee: name, role, on/off, the next shift and how many it has done. The name is a stretched link. */
export function EmployeeCard({ employee, active, busy, onToggle }: EmployeeCardProps) {
  const next = active && employee.nextShiftAt ? `Next shift ${formatDateTime(employee.nextShiftAt)}` : scheduleWords(employee.schedule);

  return (
    <li className="relative grid content-start gap-3 rounded-[14px] border border-line bg-surface p-4 transition-colors hover:border-faint">
      <div className="flex items-start gap-3">
        <div className="grid min-w-0 flex-1 gap-0.5">
          <Link
            href={employeeHref(employee.id)}
            className="truncate text-sm font-medium text-ink after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:rounded-[14px] focus-visible:after:ring-2 focus-visible:after:ring-accent"
          >
            {employee.displayName || employee.roleLabel}
          </Link>
          <span className="truncate text-xs text-muted">{employee.roleLabel}</span>
        </div>
        <Switch id={`employee-on-${employee.id}`} label={`${employee.displayName} working`} checked={active} disabled={busy}
          onChange={onToggle} className="relative z-10" />
      </div>
      <p className="font-mono text-xs text-faint">
        {next} · {employee.shiftCount.toLocaleString()} {employee.shiftCount === 1 ? "shift" : "shifts"}
      </p>
      {employee.lastError && <p className="line-clamp-2 text-xs text-bad">{employee.lastError}</p>}
    </li>
  );
}
