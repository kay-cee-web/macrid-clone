import type { ApiAuthType } from "@/types/apiConnection";

type AuthOption = {
  value: ApiAuthType;
  label: string;
  /** What the secret field is called for this kind; none has no secret. */
  secretLabel: string;
  secretHint?: string;
  /** Header and query need the name the value goes under. */
  namePlaceholder?: string;
};

/**
 * How "Connect any API" signs its requests. Basic takes `username:password`
 * as one secret (confirmed 2026-12-08 against httpbin's basic-auth check).
 */
export const AUTH_OPTIONS: AuthOption[] = [
  { value: "none", label: "None", secretLabel: "" },
  { value: "bearer", label: "Bearer token", secretLabel: "Token" },
  { value: "header", label: "Header", secretLabel: "Header value", namePlaceholder: "X-API-Key" },
  { value: "query", label: "Query parameter", secretLabel: "Parameter value", namePlaceholder: "api_key" },
  { value: "basic", label: "Basic", secretLabel: "Username and password", secretHint: "As username:password." },
];

export const authOption = (type: ApiAuthType) => AUTH_OPTIONS.find((option) => option.value === type) ?? AUTH_OPTIONS[0];
