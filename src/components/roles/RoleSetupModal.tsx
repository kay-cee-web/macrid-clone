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
import { setUpTitle } from "@/data/roles";
import { loadAgents } from "@/lib/agents/store";
import { StartRoleError, startRole } from "@/services/workbenchRoles";
import type { RoleSchedule, WorkbenchRole } from "@/types/workbenchRole";
import { MissingNeeds } from "./MissingNeeds";
import { ScheduleField } from "./ScheduleField";

/**
 * "Set up a Data Analyst" (handoff v2): a name (the role's default to start),
 * anything extra (required for Custom), and the days and time it runs. Create
 * agent starts it, toasts the backend's message and opens the new agent. A
 * refusal shows its message and, when it names what's missing, the fix.
 */
export function RoleSetupModal({ role, onClose }: { role: WorkbenchRole; onClose: () => void }) {
  const router = useRouter();
  const [name, setName] = useState(role.defaultName);
  const [duties, setDuties] = useState("");
  const [schedule, setSchedule] = useState<RoleSchedule>(role.defaultSchedule);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [refusal, setRefusal] = useState<{ message: string; missing: string[] } | null>(null);
  const [starting, setStarting] = useState(false);
  const missing = refusal?.missing.length ? refusal.missing : role.missing;

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const problems: Record<string, string> = {};
    if (!name.trim()) problems.name = "Give them a name.";
    if (role.needsDuties && !duties.trim()) problems.duties = "Say what they should do.";
    if (!schedule.days.length) problems.schedule = "Pick at least one day.";
    if (Object.keys(problems).length) return setErrors(problems);
    setStarting(true);
    setRefusal(null);
    console.log("📡 Starting role:", role.role, schedule);
    try {
      const started = await startRole(role.role, {
        name: name.trim(),
        ...(duties.trim() && { duties: duties.trim() }),
        schedule,
      });
      console.log("✅ Role started:", { role: role.role, agent: started.agentId, summary: started.summary });
      toast.success(started.message);
      // The agent is new to the list; read it again so Agent hub and Recents show it.
      void loadAgents({ force: true });
      router.push(started.agentId ? `/agents/${encodeURIComponent(started.agentId)}` : "/agents/all");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Could not set it up";
      console.error("❌ Role start refused:", role.role, err);
      setRefusal({ message, missing: err instanceof StartRoleError ? err.missing : [] });
      toast.error(message);
      setStarting(false);
    }
  }

  return (
    <Modal open onClose={onClose} title={setUpTitle(role.label)} description={role.about}>
      <form onSubmit={onSubmit} className="grid gap-4" noValidate>
        {refusal && <Alert>{refusal.message}</Alert>}
        <MissingNeeds needs={role.needs} missing={missing} />
        <TextField
          id="role-name"
          label="Name"
          value={name}
          maxLength={60}
          error={errors.name}
          onChange={(event) => {
            setName(event.target.value);
            setErrors({});
          }}
        />
        <Field
          id="role-duties"
          label={role.needsDuties ? "What they should do" : "Anything extra for them to do"}
          error={errors.duties}
          hint={role.needsDuties ? undefined : "Optional."}
        >
          <Textarea
            id="role-duties"
            rows={3}
            value={duties}
            maxLength={2000}
            onChange={(event) => {
              setDuties(event.target.value);
              setErrors({});
            }}
            placeholder={role.needsDuties ? "Every morning, check new orders and tell me which ones are late." : undefined}
          />
        </Field>
        <ScheduleField
          id="role-schedule"
          value={schedule}
          error={errors.schedule}
          onChange={(next) => {
            setSchedule(next);
            setErrors({});
          }}
        />
        <p className="text-xs text-muted">Reports to you on WhatsApp after each run.</p>
        <div className="flex justify-end gap-2 pt-1">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={starting}>
            Create agent
          </Button>
        </div>
      </form>
    </Modal>
  );
}
