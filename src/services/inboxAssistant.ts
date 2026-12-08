import { api } from "@/lib/api/client";
import { assertEnvelope } from "@/lib/api/errors";
import { toText } from "@/lib/api/pick";
import { toAssistantConfig, toAssistantMailbox } from "@/lib/inbox/assistant";
import type { AssistantConfig, AssistantMailbox, AssistantPatch } from "@/types/inboxAssistant";

/**
 * The inbox assistant's settings, one set per connected mailbox (handoff
 * 2026-12-07; probed 2026-12-08). The label fields take a name, and "" turns
 * that label off; SMTP encryption is ssl or tls only.
 */
const path = (mailboxId: string) => `/inbox-assistant/${encodeURIComponent(mailboxId)}`;

export async function fetchInboxAssistant(): Promise<AssistantConfig> {
  const { data } = await api.get("/inbox-assistant");
  assertEnvelope(data, "Could not load the inbox assistant");
  return toAssistantConfig(data);
}

/** Sends only what changed and answers with the mailbox as saved. */
export async function saveInboxAssistant(mailboxId: string, patch: AssistantPatch): Promise<AssistantMailbox> {
  const { data } = await api.put(path(mailboxId), patch);
  assertEnvelope(data, "Could not save the inbox assistant");
  return toAssistantMailbox((data as { mailbox?: unknown } | null)?.mailbox);
}

/** Checks the mailbox now, in the background; new mail shows up a little later. */
export async function runInboxAssistant(mailboxId: string): Promise<string> {
  const { data } = await api.post(`${path(mailboxId)}/run`);
  assertEnvelope(data, "Could not check the mailbox");
  return toText((data as { message?: unknown } | null)?.message) || "Checking now. New mail shows up in a minute or two.";
}
