import { api } from "@/lib/api/client";
import { assertEnvelope } from "@/lib/api/errors";
import { pickList, toText } from "@/lib/api/pick";
import { toPreset, toUsage } from "@/lib/apiConnections/normalize";
import type { AppsSnapshot } from "@/types/apiConnection";
import { fetchApiConnections, testApiConnection } from "./apiConnections";

/**
 * One-click connect to Creativeklux, Woxelo and Ebunode (handoff 2026-12-07,
 * probed 2026-12-08). Like Google's connectors, but in the same tab: the app's
 * consent page sends the browser back to /autopilot/connections with
 * `?connected=<app>` or `?connect_error=<message>&app=<app>`. Whatever
 * Dexisphere asks the app to do is paid with Dexisphere tokens.
 */

/**
 * The link to the app's consent page; it lasts 20 minutes. Only an https link
 * is followed, since the browser leaves this app for it.
 */
export async function startAppConnect(preset: string, name: string): Promise<string> {
  const { data } = await api.post(`/apps/${encodeURIComponent(preset)}/connect`);
  assertEnvelope(data, `Could not start connecting ${name}`);
  const url = toText(data?.url);
  if (!url.startsWith("https://")) throw new Error(`No sign-in link came back for ${name}. Try again.`);
  return url;
}

/** "Use an API key instead": the key from the app's own API keys screen. */
export async function connectAppWithKey(preset: string, secret: string, name: string): Promise<string> {
  const { data } = await api.post("/automation-connections", { preset, secret });
  assertEnvelope(data, `Could not connect ${name}`);
  return toText(data?.message) || `${name} connected.`;
}

/**
 * The card's Test. A refused key comes back as the app's own status code, so
 * anything 400 or above is reported as a failure, not as "It works."
 */
export async function testAppConnection(id: string, name: string): Promise<string> {
  const result = await testApiConnection(id);
  if (result.status !== null && result.status >= 400) throw new Error(`${name} answered ${result.status}. Try reconnecting it.`);
  return result.message || `${name} answered.`;
}

/**
 * The presets decide connected or not. The connection rows add a broken one's
 * error and the usage adds the token count; neither is worth failing the cards
 * for, so each falls back to nothing.
 */
export async function fetchApps(days = 30): Promise<AppsSnapshot> {
  const [presets, connections, usage] = await Promise.all([
    api.get("/automation-connections/presets").then(({ data }) => {
      assertEnvelope(data, "Could not load the apps");
      return pickList<Record<string, unknown>>(data, "presets").map(toPreset);
    }),
    fetchApiConnections().catch(() => []),
    api
      .get("/apps/usage", { params: { days } })
      .then(({ data }) => {
        assertEnvelope(data, "Could not load app usage");
        return toUsage(data);
      })
      .catch(() => ({ days, items: [] })),
  ]);
  return { presets, connections, usage: usage.items, days: usage.days };
}
