"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Textarea } from "@/components/ui/Textarea";
import { TextField } from "@/components/ui/TextField";
import { extractApiError } from "@/lib/api/errors";
import { updateEmployee } from "@/services/employees";
import type { Employee, EmployeeSchedule } from "@/types/employee";
import { ScheduleField } from "./ScheduleField";

const sameSchedule = (a: EmployeeSchedule, b: EmployeeSchedule) =>
  a.hour === b.hour && a.minute === b.minute && a.days.join() === b.days.join();

/** Name, duties and shifts; Save sends only what changed. */
export function EmployeeEditForm({ employee, onSaved }: { employee: Employee; onSaved: () => void }) {
  const [name, setName] = useState(employee.displayName);
  const [duties, setDuties] = useState(employee.duties);
  const [schedule, setSchedule] = useState(employee.schedule);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const changes = {
    ...(name.trim() !== employee.displayName && { display_name: name.trim() }),
    ...(duties !== employee.duties && { duties }),
    ...(!sameSchedule(schedule, employee.schedule) && { schedule }),
  };
  const dirty = Object.keys(changes).length > 0;

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) return setError("Give them a name.");
    if (!schedule.days.length) return setError("Pick at least one day.");
    setSaving(true);
    try {
      await updateEmployee(employee.id, changes);
      console.log("💾 Employee saved", { id: employee.id, fields: Object.keys(changes) });
      toast.success("Saved.");
      onSaved();
    } catch (err) {
      toast.error(extractApiError(err, "Could not save the employee"));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4 rounded-[14px] border border-line bg-surface p-4 sm:p-5" noValidate>
      <TextField id="employee-name" label="Name" value={name} onChange={(e) => { setName(e.target.value); setError(""); }} />
      <Field id="employee-duties" label="Duties">
        <Textarea id="employee-duties" rows={4} value={duties} onChange={(e) => setDuties(e.target.value)} />
      </Field>
      <ScheduleField id="employee-schedule" value={schedule} onChange={(next) => { setSchedule(next); setError(""); }} error={error || undefined} />
      <div className="flex justify-end">
        <Button type="submit" loading={saving} disabled={!dirty}>Save</Button>
      </div>
    </form>
  );
}
