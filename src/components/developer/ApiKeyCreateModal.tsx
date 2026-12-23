"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { CopyField } from "@/components/ui/CopyField";
import { Modal } from "@/components/ui/Modal";
import { extractApiError, fieldErrors } from "@/lib/api/errors";
import { createApiKey } from "@/services/developer";
import type { CreatedApiKey } from "@/types/developer";
import { ApiKeyFields } from "./ApiKeyFields";
import { SecretReveal } from "./SecretReveal";

type Props = { apiUrl: string; onClose: () => void; onCreated: () => void };

/** Create an API key, then reveal the full key once. */
export function ApiKeyCreateModal({ apiUrl, onClose, onCreated }: Props) {
  const [name, setName] = useState("");
  const [agentId, setAgentId] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [created, setCreated] = useState<CreatedApiKey | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const value = name.trim();
    if (!value) return setError("Give the key a name.");
    setSaving(true);
    try {
      setCreated(await createApiKey({ name: value, agentId }));
    } catch (err) {
      const reason = extractApiError(err, "Could not create that key");
      setError(fieldErrors(err).name || "");
      toast.error(reason);
    }
    setSaving(false);
  }

  function done() {
    onCreated();
    onClose();
  }

  return (
    <Modal
      open
      onClose={onClose}
      size={created ? "md" : "sm"}
      title={created ? "Copy your API key" : "Create an API key"}
      description={created ? undefined : "Name it so you know where it's used."}
    >
      {created ? (
        <SecretReveal
          secretLabel="API key"
          secret={created.secret}
          note="This is the only time you'll see this key. Store it somewhere safe."
          onDone={done}
        >
          <div className="grid gap-1.5">
            <span className="text-sm font-medium text-ink">Try it</span>
            <CopyField
              label="Sample request"
              variant="block"
              value={`curl ${apiUrl}/me \\\n  -H "Authorization: Bearer ${created.secret}"`}
            />
          </div>
        </SecretReveal>
      ) : (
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
              Create key
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
