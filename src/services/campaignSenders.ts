import { api } from "@/lib/api/client";
import { assertEnvelope } from "@/lib/api/errors";
import { toSenders } from "@/lib/campaigns/sender";
import type { CampaignSender } from "@/types/campaigns";

/**
 * Every address a campaign can send from (`GET /senders`): the connected
 * mailboxes, then the SMTP sending accounts. Not to be confused with
 * `services/senders.ts`, which adds and removes SMTP and Twilio senders.
 */
export async function fetchCampaignSenders(): Promise<CampaignSender[]> {
  const { data } = await api.get("/senders");
  assertEnvelope(data, "Could not load your senders");
  return toSenders(data);
}
