"use client";

import Link from "next/link";
import { CircleAlert, Plus, UsersRound } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { buttonStyles } from "@/components/ui/button-styles";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { HIRE_HREF } from "@/data/employees";
import { useActiveToggle } from "@/hooks/useActiveToggle";
import { useAsync } from "@/hooks/useAsync";
import { fetchEmployees, updateEmployee } from "@/services/employees";
import { EmployeeCard } from "./EmployeeCard";

const WORDS = { on: "Back at work. The next shift runs on schedule.", off: "Off. No more shifts until you switch them back on.", failed: "Could not change the employee" };

/** Autopilot → Employees (handoff 2026-12-07): who works for you, and Hire. */
export function EmployeesView() {
  const employees = useAsync(fetchEmployees, [], "Could not load your employees");
  const active = useActiveToggle((id, on) => updateEmployee(id, { is_active: on }), WORDS);
  const rows = employees.data ?? [];
  const hire = (
    <Link href={HIRE_HREF} className={buttonStyles({ className: "gap-1.5" })}>
      <Plus className="size-4" aria-hidden />
      Hire
    </Link>
  );

  return (
    <div className="mx-auto grid w-full max-w-400 content-start gap-8 px-4 pb-16 pt-8 sm:px-6 xl:px-10">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="grid gap-1">
          <h1 className="font-sans text-2xl font-normal tracking-normal text-ink">Employees</h1>
          <p className="text-sm text-muted">AI staff who work shifts and report to you after each one.</p>
        </div>
        {hire}
      </header>

      {employees.status === "error" ? (
        <EmptyState tone="bad" icon={<CircleAlert />} title="Couldn't load your employees" description={employees.error}
          action={<Button variant="secondary" size="sm" onClick={employees.reload}>Try again</Button>} />
      ) : !employees.data ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{[0, 1, 2].map((n) => <Skeleton key={n} className="h-28 rounded-[14px]" />)}</div>
      ) : rows.length ? (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {rows.map((employee) => (
            <EmployeeCard key={employee.id} employee={employee} active={active.isOn(employee.id, employee.isActive)}
              busy={active.busy === employee.id} onToggle={(on) => void active.toggle(employee.id, on)} />
          ))}
        </ul>
      ) : (
        <EmptyState icon={<UsersRound />} title="No one hired yet" description="An assistant, a bookkeeper, a sales rep and more." action={hire} />
      )}
    </div>
  );
}
