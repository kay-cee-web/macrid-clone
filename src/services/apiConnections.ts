import { api } from "@/lib/api/client";
import { assertEnvelope } from "@/lib/api/errors";
import { pickOne, toText } from "@/lib/api/pick";
import { toApiConnection, toApiConnections, toTestResult } from "@/lib/apiConnections/normalize";
import type { ApiConnection, ApiConnectionInput, ConnectionTestRequest, ConnectionTestResult } from "@/types/apiConnection";

/**
 * Connectors › Any API (handoff v2, 2026-12-09): `/connectors/apis`, the same
 * rows `/automation-connections` held when it was probed (2026-12-08). The
 * Netsprin apps are rows here too, with a `preset`; Any API shows only the
 * user's own (`preset` null). Creating one tests the address first — a private
 * or unreachable one is a 422 "That address cannot be reached from
 * Dexisphere." — and the secret is never sent back.
 */
const BASE = "/connectors/apis";
const path = (id: string) => `${BASE}/${encodeURIComponent(id)}`;

/** The user's own APIs; the apps' rows are left out, since their cards are connectors. */
export async function fetchApiConnections(): Promise<ApiConnection[]> {
  const { data } = await api.get(BASE);
  assertEnvelope(data, "Could not load your APIs");
  return toApiConnections(data).filter((row) => !row.preset);
}

export async function createApiConnection(input: ApiConnectionInput): Promise<ApiConnection> {
  const { data } = await api.post(BASE, input);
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

/** Automations that use it pause and ask the owner. */
export async function deleteApiConnection(id: string): Promise<string> {
  const { data } = await api.delete(path(id));
  assertEnvelope(data, "Could not remove that connection");
  return toText(data?.message) || "Connection removed.";
}
