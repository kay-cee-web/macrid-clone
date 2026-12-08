import { authOption } from "@/data/apiConnections";
import type { ApiAuthType, ApiConnection, ApiConnectionInput } from "@/types/apiConnection";

/** The add/edit form's values, as typed. */
export type ApiConnectionForm = {
  name: string;
  baseUrl: string;
  docsUrl: string;
  authType: ApiAuthType;
  authName: string;
  /** Empty means "keep the saved one" when editing. */
  secret: string;
};

/** Form field → the API's name for it, which is what errors are keyed by. */
export const API_FIELD: Record<keyof ApiConnectionForm, string> = {
  name: "name",
  baseUrl: "base_url",
  docsUrl: "docs_url",
  authType: "auth_type",
  authName: "auth_name",
  secret: "secret",
};

export const formFrom = (connection: ApiConnection | null): ApiConnectionForm => ({
  name: connection?.name ?? "",
  baseUrl: connection?.baseUrl ?? "https://",
  docsUrl: connection?.docsUrl ?? "",
  authType: connection?.authType ?? "bearer",
  authName: connection?.authName ?? "",
  secret: "",
});

export const needsAuthName = (type: ApiAuthType) => Boolean(authOption(type).namePlaceholder);

const isHttps = (value: string) => {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
};

/**
 * What the browser can say before asking: required fields, https only, and a
 * secret when there's none saved. Reachability is the backend's call — it
 * refuses private and unreachable addresses itself.
 */
export function validate(form: ApiConnectionForm, existing: ApiConnection | null): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!form.name.trim()) errors.name = "Give it a name.";
  if (!isHttps(form.baseUrl.trim())) errors.base_url = "Use a full https:// address.";
  if (form.docsUrl.trim() && !isHttps(form.docsUrl.trim())) errors.docs_url = "Use a full https:// address, or leave it empty.";
  if (needsAuthName(form.authType) && !form.authName.trim()) errors.auth_name = "Say which name the key goes under.";
  const hasSaved = Boolean(existing?.hasSecret) && existing?.authType !== "none";
  if (form.authType !== "none" && !form.secret && !hasSaved) errors.secret = "Paste the secret.";
  return errors;
}

/** The body for POST or PUT. The secret goes only when one was typed. */
export function toInput(form: ApiConnectionForm): ApiConnectionInput {
  return {
    name: form.name.trim(),
    base_url: form.baseUrl.trim(),
    docs_url: form.docsUrl.trim() || null,
    auth_type: form.authType,
    ...(needsAuthName(form.authType) && { auth_name: form.authName.trim() }),
    ...(form.authType !== "none" && Boolean(form.secret) && { secret: form.secret }),
  };
}
