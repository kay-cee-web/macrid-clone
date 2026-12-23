"use client";

import { Field } from "@/components/ui/Field";
import { Select } from "@/components/ui/Select";
import { TextField } from "@/components/ui/TextField";
import { useAgents } from "@/hooks/useAgents";

type ApiKeyFieldsProps = {
  name: string;
  agentId: string;
  nameError?: string;
  onName: (value: string) => void;
  onAgent: (value: string) => void;
};

/** Name + Agent, shared by the create and edit key modals. */
export function ApiKeyFields({ name, agentId, nameError, onName, onAgent }: ApiKeyFieldsProps) {
  const { agents } = useAgents();

  return (
    <>
      <TextField
        id="key-name"
        label="Name"
        placeholder="e.g. Zapier"
        maxLength={120}
        autoComplete="off"
        value={name}
        error={nameError}
        onChange={(event) => onName(event.target.value)}
        autoFocus
      />
      <Field id="key-agent" label="Agent" hint="The agent that answers when this key talks to “your agent”.">
        <Select id="key-agent" value={agentId} onChange={(event) => onAgent(event.target.value)}>
          <option value="">Main agent</option>
          {agents.map((agent) => (
            <option key={agent.id} value={agent.id}>
              {agent.name}
            </option>
          ))}
        </Select>
      </Field>
    </>
  );
}
