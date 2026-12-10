/**
 * Connectors › Any API (handoff v2; rows probed 2026-12-08): any HTTPS API the
 * user adds once. The Netsprin apps are the same rows with a `preset`.
 */
export type ApiAuthType = "none" | "bearer" | "header" | "query" | "basic";

export type ApiConnection = {
  id: string;
  name: string;
  baseUrl: string;
  authType: ApiAuthType;
  /** The header or query parameter's name, for `header` and `query`. */
  authName: string;
  /** The secret itself is never returned. */
  hasSecret: boolean;
  docsUrl: string;
  /** What the AI kept from reading the docs. Read-only. */
  notes: string;
  active: boolean;
  lastError: string;
  lastUsedAt: string;
  createdAt: string;
  /** "creativeklux", "woxelo", "ebunode"; "" for an API the user added. */
  preset: string;
};

/** POST and PUT bodies. Leave `secret` out to keep the saved one. */
export type ApiConnectionInput = {
  name?: string;
  base_url?: string;
  auth_type?: ApiAuthType;
  auth_name?: string;
  secret?: string;
  /** null clears it. */
  docs_url?: string | null;
  is_active?: boolean;
};

export type ConnectionTestRequest = { method?: "GET" | "POST"; path?: string };

/** `{message, response: {status, body}}` — the API's own answer, shown as it came. */
export type ConnectionTestResult = { message: string; status: number | null; body: unknown };
