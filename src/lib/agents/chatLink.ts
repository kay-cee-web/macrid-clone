import type { ChatImage } from "@/types/agent";

type ChatLinkOptions = {
  task?: string;
  images?: ChatImage[];
  /** Send the task once the chat's history has loaded, instead of leaving it drafted. */
  send?: boolean;
};

/**
 * An agent's chat with work handed to it, in the query `ChatView` reads:
 * `?task=` drafts it, `?img=` stages already-hosted images, `?send=1` sends it.
 */
export function agentChatHref(agentId: string, { task = "", images = [], send = false }: ChatLinkOptions = {}): string {
  const brief = task.trim();
  const query = new URLSearchParams();
  if (brief) query.set("task", brief);
  images.forEach((image) => query.append("img", image.url));
  if (brief && send) query.set("send", "1");
  return query.size ? `/agents/${agentId}?${query.toString()}` : `/agents/${agentId}`;
}
