"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { extractApiError, fieldErrors } from "@/lib/api/errors";
import { API_FIELD, formFrom, toInput, validate, type ApiConnectionForm } from "@/lib/apiConnections/form";
import { createApiConnection, updateApiConnection } from "@/services/apiConnections";
import type { ApiConnection } from "@/types/apiConnection";
import { ApiConnectionFields } from "./ApiConnectionFields";

type ApiConnectionModalProps = {
  /** null adds a new one. */
  connection: ApiConnection | null;
  onClose: () => void;
  onSaved: () => void;
};

/**
 * Add or edit an API. The backend refuses a private or unreachable address
 * with its own sentence, shown above the fields (a toast can sit under the
 * dialog's top layer). What it learned from the docs shows read-only.
 */
export function ApiConnectionModal({ connection, onClose, onSaved }: ApiConnectionModalProps) {
  const [form, setForm] = useState<ApiConnectionForm>(() => formFrom(connection));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [failure, setFailure] = useState("");
  const [saving, setSaving] = useState(false);
  const secretSaved = Boolean(connection?.hasSecret) && connection?.authType !== "none";

  const change = (patch: Partial<ApiConnectionForm>) => {
    setForm((current) => ({ ...current, ...patch }));
    const cleared = (Object.keys(patch) as (keyof ApiConnectionForm)[]).map((key) => [API_FIELD[key], ""]);
    setErrors((current) => ({ ...current, ...Object.fromEntries(cleared) }));
    setFailure("");
  };

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const problems = validate(form, connection);
    if (Object.keys(problems).length) return setErrors(problems);
    setSaving(true);
    try {
      const saved = connection
        ? await updateApiConnection(connection.id, toInput(form))
        : await createApiConnection(toInput(form));
      toast.success(connection ? `${saved.name} saved.` : `${saved.name} added.`);
      onSaved();
    } catch (err) {
      const message = extractApiError(err, connection ? "Could not save that API" : "Could not add that API");
      setErrors(fieldErrors(err));
      setFailure(message);
      toast.error(message);
      setSaving(false);
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={connection ? `Edit ${connection.name}` : "Connect an API"}
      description="Add it once; then ask for things like “create the order in my shop API”."
    >
      <form onSubmit={onSubmit} className="grid gap-4" noValidate>
        {failure && <Alert>{failure}</Alert>}
        <ApiConnectionFields form={form} errors={errors} secretSaved={secretSaved} onChange={change} />
        {connection?.notes && (
          <div className="grid gap-1.5">
            <span className="text-sm font-medium text-ink">What Dexisphere learned from the docs</span>
            <p className="max-h-48 overflow-y-auto whitespace-pre-line rounded-xl bg-raised px-3 py-2 text-sm text-muted">
              {connection.notes}
            </p>
          </div>
        )}
        <div className="flex justify-end gap-2 pt-1">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={saving}>
            {connection ? "Save" : "Add API"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
