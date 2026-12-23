import { api } from "@/lib/api/client";
import { assertEnvelope } from "@/lib/api/errors";
import { pickOne, toText } from "@/lib/api/pick";
import { normalizeApiKey, normalizeApiKeysLoad, normalizeCreatedKey } from "@/lib/developer/normalize";
import type { ApiKey, ApiKeysLoad, CreatedApiKey } from "@/types/developer";

/**
 * Public API keys and connected AI apps (MCP), both served by /api-keys. The
 * full key is returned only once, at creation; the server keeps a hash, so it
 * can never be shown again. Never store the full key — see the Developers card.
 */
const FALLBACK = "Could not load your API keys";

export async function fetchApiKeys(): Promise<ApiKeysLoad> {
  const { data } = await api.get("/api-keys");
  assertEnvelope(data, FALLBACK);
  return normalizeApiKeysLoad(data);
}

/** Create a key; `secret` on the result is the full key, shown once. */
export async function createApiKey(input: { name: string; agentId?: string }): Promise<CreatedApiKey> {
  const body: Record<string, unknown> = { name: input.name };
  if (input.agentId) body.agent_id = Number(input.agentId);
  const { data } = await api.post("/api-keys", body);
  assertEnvelope(data, "Could not create that key");
  return normalizeCreatedKey(pickOne<Record<string, unknown>>(data, "key"));
}

/** Rename or move a key to another agent. `agentId: ""` sets it back to Main agent. */
export async function updateApiKey(id: string, changes: { name?: string; agentId?: string }): Promise<ApiKey> {
  const body: Record<string, unknown> = {};
  if (changes.name !== undefined) body.name = changes.name;
  if (changes.agentId !== undefined) body.agent_id = changes.agentId ? Number(changes.agentId) : null;
  const { data } = await api.patch(`/api-keys/${id}`, body);
  assertEnvelope(data, "Could not update that key");
  return normalizeApiKey(pickOne<Record<string, unknown>>(data, "key"));
}

/** Revoke a key or disconnect an AI app (same route); returns the server's message. */
export async function deleteApiKey(id: string): Promise<string> {
  const { data } = await api.delete(`/api-keys/${id}`);
  assertEnvelope(data, "Could not revoke that key");
  return toText((data as Record<string, unknown>)?.message) || "Key revoked.";
}
