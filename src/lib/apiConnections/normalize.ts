import { pickList, toBool, toMaybeNumber, toText, toUtcIso } from "@/lib/api/pick";
import type { ApiAuthType, ApiConnection, ConnectionTestResult } from "@/types/apiConnection";

type Row = Record<string, unknown>;

const AUTH_TYPES: ApiAuthType[] = ["none", "bearer", "header", "query", "basic"];
const asRecord = (value: unknown): Row => (value && typeof value === "object" ? (value as Row) : {});

/**
 * Seen 2026-12-08: `{id, name, base_url, auth_type, auth_name, has_secret,
 * docs_url, preset, notes, is_active, last_error, last_used_at, created_at}`,
 * dates in the bare "2026-12-08 14:05:19" form (UTC).
 */
export function toApiConnection(row: Row): ApiConnection {
  const authType = toText(row.auth_type) as ApiAuthType;
  return {
    id: toText(row.id),
    name: toText(row.name) || toText(row.base_url),
    baseUrl: toText(row.base_url),
    authType: AUTH_TYPES.includes(authType) ? authType : "none",
    authName: toText(row.auth_name),
    hasSecret: toBool(row.has_secret, false),
    docsUrl: toText(row.docs_url),
    notes: toText(row.notes),
    active: toBool(row.is_active, true),
    lastError: toText(row.last_error),
    lastUsedAt: toUtcIso(row.last_used_at),
    createdAt: toUtcIso(row.created_at),
    preset: toText(row.preset),
  };
}

export const toApiConnections = (data: unknown) => pickList<Row>(data, "connections").map(toApiConnection);

/** `{status, message: "It works.", response: {status: 200, body}}`. */
export function toTestResult(data: unknown): ConnectionTestResult {
  const body = asRecord(data);
  const response = asRecord(body.response);
  return { message: toText(body.message), status: toMaybeNumber(response.status), body: response.body ?? null };
}
