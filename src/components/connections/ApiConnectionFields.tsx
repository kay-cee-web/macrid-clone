"use client";

import { Field } from "@/components/ui/Field";
import { Select } from "@/components/ui/Select";
import { PasswordField, TextField } from "@/components/ui/TextField";
import { AUTH_OPTIONS, authOption } from "@/data/apiConnections";
import { needsAuthName, type ApiConnectionForm } from "@/lib/apiConnections/form";
import type { ApiAuthType } from "@/types/apiConnection";

type ApiConnectionFieldsProps = {
  form: ApiConnectionForm;
  errors: Record<string, string>;
  /** A secret is already saved, so an empty field keeps it. */
  secretSaved: boolean;
  onChange: (patch: Partial<ApiConnectionForm>) => void;
};

/** Name, address, docs and how requests are signed. Errors are keyed by the API's field names. */
export function ApiConnectionFields({ form, errors, secretSaved, onChange }: ApiConnectionFieldsProps) {
  const auth = authOption(form.authType);

  return (
    <>
      <TextField
        id="api-name"
        label="Name"
        value={form.name}
        placeholder="My shop"
        error={errors.name}
        onChange={(e) => onChange({ name: e.target.value })}
      />
      <TextField
        id="api-base-url"
        label="Base URL"
        type="url"
        inputMode="url"
        value={form.baseUrl}
        placeholder="https://api.example.com"
        error={errors.base_url}
        onChange={(e) => onChange({ baseUrl: e.target.value })}
      />
      <TextField
        id="api-docs-url"
        label="Docs URL (optional)"
        type="url"
        inputMode="url"
        value={form.docsUrl}
        placeholder="https://docs.example.com"
        hint="Recommended: Dexisphere reads them to learn the API."
        error={errors.docs_url}
        onChange={(e) => onChange({ docsUrl: e.target.value })}
      />
      <Field id="api-auth-type" label="Authentication" error={errors.auth_type}>
        <Select
          id="api-auth-type"
          value={form.authType}
          onChange={(e) => onChange({ authType: e.target.value as ApiAuthType })}
        >
          {AUTH_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
      </Field>
      {needsAuthName(form.authType) && (
        <TextField
          id="api-auth-name"
          label={form.authType === "header" ? "Header name" : "Parameter name"}
          value={form.authName}
          placeholder={auth.namePlaceholder}
          error={errors.auth_name}
          onChange={(e) => onChange({ authName: e.target.value })}
        />
      )}
      {form.authType !== "none" && (
        <PasswordField
          id="api-secret"
          label={auth.secretLabel}
          value={form.secret}
          autoComplete="off"
          placeholder={secretSaved ? "•••• saved" : undefined}
          hint={secretSaved ? "Leave empty to keep the saved one." : auth.secretHint}
          error={errors.secret}
          onChange={(e) => onChange({ secret: e.target.value })}
        />
      )}
    </>
  );
}
