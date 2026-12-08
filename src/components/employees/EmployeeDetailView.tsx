"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CircleAlert, UserMinus } from "lucide-react";
import { toast } from "sonner";
import { RecordsSection } from "@/components/records/RecordsSection";
import { Button } from "@/components/ui/Button";
import { buttonStyles } from "@/components/ui/button-styles";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { Switch } from "@/components/ui/Switch";
import { EMPLOYEES_HREF } from "@/data/employees";
import { useActiveToggle } from "@/hooks/useActiveToggle";
import { useAsync } from "@/hooks/useAsync";
import { extractApiError } from "@/lib/api/errors";
import { refreshEmployeeAgents } from "@/lib/employees/agentIds";
import { fetchEmployees, letGoEmployee, updateEmployee } from "@/services/employees";
import { EmployeeEditForm } from "./EmployeeEditForm";
import { ShiftHistory } from "./ShiftHistory";
import { ShiftRunner } from "./ShiftRunner";

const WORDS = { on: "Back at work.", off: "Off. No more shifts until you switch them back on.", failed: "Could not change the employee" };

/** One employee: switch on or off, edit, run a shift now, the shift history, and Let go. No single read exists, so it finds itself in the list. */
export function EmployeeDetailView({ id }: { id: string }) {
  const router = useRouter();
  const employees = useAsync(fetchEmployees, [], "Could not load your employees");
  const [refreshKey, setRefreshKey] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const active = useActiveToggle((employeeId, on) => updateEmployee(employeeId, { is_active: on }), WORDS);
  const employee = employees.data?.find((row) => row.id === id);
  const container = "mx-auto grid w-full max-w-4xl content-start gap-8 px-4 pb-16 pt-6 sm:px-6";
  const back = (
    <Link href={EMPLOYEES_HREF} className={buttonStyles({ variant: "ghost", size: "sm", className: "-ml-2 w-fit gap-1.5" })}>
      <ArrowLeft className="size-4" aria-hidden />
      Employees
    </Link>
  );

  if (!employee) {
    const missing = Boolean(employees.data);
    return (
      <div className={container}>
        {back}
        {employees.status === "error" || missing ? (
          <EmptyState tone="bad" icon={<CircleAlert />} title={missing ? "That employee isn't here" : "Couldn't load the employee"}
            description={missing ? undefined : employees.error} />
        ) : (
          <Skeleton className="h-64 rounded-[14px]" />
        )}
      </div>
    );
  }

  const name = employee.displayName || employee.roleLabel;
  return (
    <div className={container}>
      {back}
      <header className="flex flex-wrap items-center gap-3">
        <div className="grid min-w-0 flex-1 gap-0.5">
          <h1 className="truncate font-sans text-2xl font-normal tracking-normal text-ink">{name}</h1>
          <span className="text-sm text-muted">{employee.roleLabel}</span>
        </div>
        <Switch id="employee-active" label={`${name} working`} checked={active.isOn(employee.id, employee.isActive)}
          disabled={active.busy === employee.id} onChange={(on) => void active.toggle(employee.id, on)} />
        <Button variant="ghost" size="sm" iconRight={<UserMinus className="size-3.5" />} onClick={() => setLeaving(true)}>Let go</Button>
      </header>
      {employee.lastError && <p className="text-sm text-bad">{employee.lastError}</p>}

      <ShiftRunner employeeId={employee.id} name={name} onDone={() => setRefreshKey((n) => n + 1)} />
      <RecordsSection title="Job">
        <EmployeeEditForm key={`${employee.displayName}|${employee.duties}|${employee.schedule.days.join()}|${employee.schedule.hour}:${employee.schedule.minute}`}
          employee={employee} onSaved={employees.reload} />
      </RecordsSection>
      <RecordsSection title="Shifts">
        <ShiftHistory employeeId={employee.id} refreshKey={refreshKey} />
      </RecordsSection>

      {leaving && (
        <ConfirmModal
          title={`Let ${name} go?`}
          description="They stop working. Their past reports are kept."
          confirmLabel="Let go"
          onClose={() => setLeaving(false)}
          onConfirm={async () => {
            try {
              toast.success(await letGoEmployee(employee.id));
              void refreshEmployeeAgents();
              router.push(EMPLOYEES_HREF);
              return true;
            } catch (err) {
              toast.error(extractApiError(err, "Could not let them go"));
              return false;
            }
          }}
        />
      )}
    </div>
  );
}
