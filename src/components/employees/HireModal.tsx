"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { Textarea } from "@/components/ui/Textarea";
import { TextField } from "@/components/ui/TextField";
import { EMPLOYEES_HREF, employeeHref } from "@/data/employees";
import { refreshEmployeeAgents } from "@/lib/employees/agentIds";
import { HireError, hireEmployee } from "@/services/employees";
import type { EmployeeRole, EmployeeSchedule } from "@/types/employee";
import { MissingNeeds } from "./MissingNeeds";
import { ScheduleField } from "./ScheduleField";

/** Hire one role: a name (its default to start), duties, and shifts. A refusal shows what's still to connect. */
export function HireModal({ role, onClose }: { role: EmployeeRole; onClose: () => void }) {
  const router = useRouter();
  const [name, setName] = useState(role.defaultName);
  const [duties, setDuties] = useState("");
  const [schedule, setSchedule] = useState<EmployeeSchedule>(role.defaultSchedule);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [refusal, setRefusal] = useState<{ message: string; missing: string[] } | null>(null);
  const [hiring, setHiring] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const problems: Record<string, string> = {};
    if (role.needsDuties && !duties.trim()) problems.duties = "Describe the job.";
    if (!schedule.days.length) problems.schedule = "Pick at least one day.";
    if (Object.keys(problems).length) return setErrors(problems);
    setHiring(true);
    setRefusal(null);
    try {
      const { employee, message } = await hireEmployee({
        role: role.role,
        display_name: name.trim() || role.defaultName,
        ...(duties.trim() && { duties: duties.trim() }),
        schedule,
      });
      console.log("✅ Employee hired", { id: employee.id, role: role.role });
      toast.success(message);
      void refreshEmployeeAgents();
      router.push(employee.id ? employeeHref(employee.id) : EMPLOYEES_HREF);
    } catch (err) {
      const missing = err instanceof HireError ? err.missing : [];
      const message = err instanceof Error ? err.message : "Could not hire them";
      console.error("❌ Hire refused", err);
      setRefusal({ message, missing });
      toast.error(message);
      setHiring(false);
    }
  }

  return (
    <Modal open onClose={onClose} title={role.label} description={role.about}>
      <form onSubmit={onSubmit} className="grid gap-4" noValidate>
        {refusal && (
          <div className="grid gap-2">
            <Alert>{refusal.message}</Alert>
            <MissingNeeds needs={role.needs} missing={refusal.missing} />
          </div>
        )}
        <TextField id="hire-name" label="Name" value={name} onChange={(e) => setName(e.target.value)} />
        <Field id="hire-duties" label={role.needsDuties ? "The job" : "Duties (optional)"} error={errors.duties}
          hint={role.needsDuties ? undefined : "Anything on top of the role's usual work."}>
          <Textarea id="hire-duties" rows={4} value={duties} onChange={(e) => { setDuties(e.target.value); setErrors({}); }}
            placeholder={role.needsDuties ? "Every morning, check new orders in Shopify and tell me which ones are late." : undefined} />
        </Field>
        <ScheduleField id="hire-schedule" value={schedule} onChange={(next) => { setSchedule(next); setErrors({}); }} error={errors.schedule} />
        <div className="flex justify-end gap-2 pt-1">
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={hiring}>Hire {name.trim() || role.defaultName}</Button>
        </div>
      </form>
    </Modal>
  );
}
