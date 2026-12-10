import { api } from "@/lib/api/client";
import { assertEnvelope } from "@/lib/api/errors";

/**
 * Replies waiting for a yes (first replies to new customers, sequence emails)
 * are Briefing items since v2 (2026-12-09); approving and rejecting are the
 * card's own buttons. This is the one call the card makes itself: an edited
 * draft is saved first, then the button runs. A missing id is 404 "Email not
 * found." (probed 2026-12-08); only a pending reply can be edited.
 */
export async function updateReply(id: string, text: { subject: string; body: string }): Promise<void> {
  const { data } = await api.put(`/replies/${encodeURIComponent(id)}`, text);
  assertEnvelope(data, "Could not save the reply");
}
