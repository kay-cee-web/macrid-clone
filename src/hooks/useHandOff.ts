"use client";

import { useRouter } from "next/navigation";
import { useCreateAgent } from "@/hooks/useCreateAgent";
import { agentChatHref } from "@/lib/agents/chatLink";
import type { ChatImage } from "@/types/agent";

/**
 * Home's "Give it to": hand a task to a new agent or to one the account
 * already has. Either way it opens that agent's chat with the task sent
 * (`?send=1`), so the work starts rather than waiting in a composer.
 */
export function useHandOff() {
  const router = useRouter();
  const { create, creating } = useCreateAgent();

  /** `agentId` "" makes a new agent from the task (the backend names it). True when the task was taken. */
  async function handOff(text: string, images: ChatImage[], agentId: string): Promise<boolean> {
    if (!agentId) return Boolean(await create(text, images, { send: true }));
    console.log("📡 Handing the task to agent", agentId);
    router.push(agentChatHref(agentId, { task: text, images, send: true }));
    return true;
  }

  return { handOff, creating };
}
