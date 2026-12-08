import type { Metadata } from "next";
import { InboxView } from "@/components/inbox/InboxView";
import { pageMetadata } from "@/lib/seo/site";

export const metadata: Metadata = pageMetadata({
  title: "Inbox",
  description: "Every new email sorted, summarised and given a reply by the inbox assistant.",
  path: "/autopilot/inbox",
});

export default function InboxPage() {
  return <InboxView />;
}
