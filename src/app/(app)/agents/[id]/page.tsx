import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { ChatView } from "@/components/chat/ChatView";
import { pageMetadata } from "@/lib/seo/site";

export const metadata: Metadata = pageMetadata({
  title: "Chat",
  description: "Chat with your agent and see what it changed in your records after every reply.",
});

/**
 * The workspace's other tabs are their own routes. Notification links name one
 * as a query (`/agents/101?tab=workflows`), so a known `tab` lands on it.
 */
const TABS = new Set(["workflows", "plugins", "settings"]);

export default async function AgentChatPage({ params, searchParams }: PageProps<"/agents/[id]">) {
  const { tab } = await searchParams;
  if (typeof tab === "string" && TABS.has(tab)) {
    const { id } = await params;
    redirect(`/agents/${encodeURIComponent(id)}/${tab}`);
  }

  return (
    <Suspense>
      <ChatView />
    </Suspense>
  );
}
