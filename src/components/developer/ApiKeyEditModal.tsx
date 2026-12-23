"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { extractApiError, fieldErrors } from "@/lib/api/errors";
import { updateApiKey } from "@/services/developer";
import type { ApiKey } from "@/types/developer";
import { ApiKeyFields } from "./ApiKeyFields";

type Props = { apiKey: ApiKey; onClose: () => void; onSaved: () => void };

/** Rename a key or move it to another agent (PATCH). */
export function ApiKeyEditModal({ apiKey, onClose, onSaved }: Props) {
  const [name, setName] = useState(apiKey.name);
  const [agentId, setAgentId] = useState(apiKey.agentId);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const value = name.trim();
    if (!value) return setError("Give the key a name.");
    setSaving(true);
    try {
      await updateApiKey(apiKey.id, { name: value, agentId });
      toast.success("Key updated.");
      onSaved();
      onClose();
    } catch (err) {
      const reason = extractApiError(err, "Could not update that key");
      setError(fieldErrors(err).name || "");
      toast.error(reason);
      setSaving(false);
    }
  }

  return (
    <Modal open onClose={onClose} size="sm" title="Edit API key">
      <form onSubmit={submit} className="grid gap-4" noValidate>
        <ApiKeyFields
          name={name}
          agentId={agentId}
          nameError={error}
          onName={(value) => {
            setName(value);
            setError("");
          }}
          onAgent={setAgentId}
        />
        <div className="flex justify-end gap-2 pt-1">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={saving}>
            Save changes
          </Button>
        </div>
      </form>
    </Modal>
  );
}
