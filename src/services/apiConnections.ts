import { api } from "@/lib/api/client";
import { assertEnvelope } from "@/lib/api/errors";
import { pickOne, toText } from "@/lib/api/pick";
import { toApiConnection, toApiConnections, toTestResult } from "@/lib/apiConnections/normalize";
import type { ApiConnection, ApiConnectionInput, ConnectionTestRequest, ConnectionTestResult } from "@/types/apiConnection";

/**
 * `/automation-connections` (probed 2026-12-08): every API the user added, and
 * the Netsprin apps as rows with a `preset`. Creating one tests the address
 * first — a private or unreachable one is a 422 "That address cannot be reached
 * from Dexisphere." — and the secret is never sent back.
 */
const path = (id: string) => `/automation-connections/${encodeURIComponent(id)}`;

export async function fetchApiConnections(): Promise<ApiConnection[]> {
  const { data } = await api.get("/automation-connections");
  assertEnvelope(data, "Could not load your connections");
  return toApiConnections(data);
}

export async function createApiConnection(input: ApiConnectionInput): Promise<ApiConnection> {
  const { data } = await api.post("/automation-connections", input);
  assertEnvelope(data, "Could not add that API");
  return toApiConnection(pickOne<Record<string, unknown>>(data, "connection"));
}

/** Any of the create fields plus `is_active`. Answers with the whole row. */
export async function updateApiConnection(id: string, patch: ApiConnectionInput): Promise<ApiConnection> {
  const { data } = await api.put(path(id), patch);
  assertEnvelope(data, "Could not save that connection");
  return toApiConnection(pickOne<Record<string, unknown>>(data, "connection"));
}

/** Calls the API for real, with the saved credentials. Nothing is stored. */
export async function testApiConnection(id: string, request: ConnectionTestRequest = {}): Promise<ConnectionTestResult> {
  // Both optional (handoff doc); only what was given is sent.
  const body: ConnectionTestRequest = {};
  if (request.method) body.method = request.method;
  if (request.path?.trim()) body.path = request.path.trim();
  const { data } = await api.post(`${path(id)}/test`, body);
  assertEnvelope(data, "Could not test that connection");
  return toTestResult(data);
}

/** Automations that use it pause and ask the owner; for an app, the key is revoked on its side too. */
export async function deleteApiConnection(id: string): Promise<string> {
  const { data } = await api.delete(path(id));
  assertEnvelope(data, "Could not remove that connection");
  return toText(data?.message) || "Connection removed.";
}
