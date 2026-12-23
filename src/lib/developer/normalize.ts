import { DEXISPHERE_DOCS_URL } from "@/lib/config";
import { pickList, toBool, toNumber, toText } from "@/lib/api/pick";
import type { ApiKey, ApiKeysLoad, CreatedApiKey } from "@/types/developer";

/** One API-key / MCP-app row from GET /api-keys (ids become strings; nulls become ""). */
export function normalizeApiKey(row: Record<string, unknown>): ApiKey {
  return {
    id: toText(row.id),
    name: toText(row.name) || "Untitled key",
    source: toText(row.source) || "settings",
    keyPrefix: toText(row.key_prefix),
    agentId: toText(row.agent_id),
    lastUsedAt: toText(row.last_used_at),
    useCount: toNumber(row.use_count),
    revoked: toBool(row.revoked, false),
    createdAt: toText(row.created_at),
  };
}

/** The GET /api-keys envelope: the rows plus the docs, API and MCP URLs. */
export function normalizeApiKeysLoad(data: unknown): ApiKeysLoad {
  const d = (data ?? {}) as Record<string, unknown>;
  return {
    keys: pickList<Record<string, unknown>>(data, "keys").map(normalizeApiKey),
    limit: toNumber(d.limit) || 20,
    docsUrl: toText(d.docs) || DEXISPHERE_DOCS_URL,
    apiUrl: toText(d.api_url),
    mcpUrl: toText(d.mcp_url),
  };
}

/** A create response, keeping the one-time full `key` as `secret`. */
export function normalizeCreatedKey(row: Record<string, unknown>): CreatedApiKey {
  return { ...normalizeApiKey(row), secret: toText(row.key) };
}
