import type { Metadata } from "next";
import { Suspense } from "react";
import { InboxSetupView } from "@/components/inbox/setup/InboxSetupView";
import { pageMetadata } from "@/lib/seo/site";

export const metadata: Metadata = pageMetadata({
  title: "Inbox assistant",
  description: "How the inbox assistant sorts, labels and answers each mailbox.",
  path: "/autopilot/inbox/setup",
});

/** `?mailbox=` picks the mailbox, so the Mailboxes list can link straight to one. */
export default function InboxSetupPage() {
  return (
    <Suspense>
      <InboxSetupView />
    </Suspense>
  );
}
