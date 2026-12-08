import { api } from "@/lib/api/client";
import { API_ROOT } from "@/lib/api/config";
import { assertEnvelope } from "@/lib/api/errors";
import { toText } from "@/lib/api/pick";

/**
 * The unsubscribe link in every marketing email (handoff 2026-12-07). A public
 * route one level above the userend group, so it takes the absolute URL; no
 * token is needed. POST only — GET answers 405. An unknown address is a 404
 * `{success: false, message: "Email not found in our system"}` (probed
 * 2026-12-08), which reaches the page word for word.
 */
export async function unsubscribe(trackCode: string, email: string): Promise<string> {
  const { data } = await api.post(`${API_ROOT}/unsubscribe/${encodeURIComponent(trackCode)}`, { email });
  assertEnvelope(data, "Could not unsubscribe you");
  return toText((data as { message?: unknown } | null)?.message);
}
