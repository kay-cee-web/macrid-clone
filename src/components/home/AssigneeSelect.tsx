"use client";

import { useId } from "react";
import { Select } from "@/components/ui/Select";
import { useAgents } from "@/hooks/useAgents";

type AssigneeSelectProps = {
  /** The agent's id, or "" for a new agent. */
  value: string;
  onChange: (agentId: string) => void;
  disabled?: boolean;
};

/**
 * Home's "Give it to": a new agent (the default, as Home has always done — the
 * backend names it from the task) or one the account already has, by name and
 * role. A native select, so a long list is the phone's own picker.
 */
export function AssigneeSelect({ value, onChange, disabled }: AssigneeSelectProps) {
  const id = useId();
  const { agents } = useAgents();

  return (
    <div className="flex min-w-0 items-center gap-2 text-sm text-muted">
      <label htmlFor={id} className="hidden shrink-0 sm:inline">
        Give it to
      </label>
      <Select
        id={id}
        size="sm"
        aria-label="Give it to"
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        className="min-w-0 max-w-52"
      >
        <option value="">A new agent</option>
        {agents.map((agent) => (
          <option key={agent.id} value={agent.id}>
            {agent.roleLabel ? `${agent.name} · ${agent.roleLabel}` : agent.name}
          </option>
        ))}
      </Select>
    </div>
  );
}
