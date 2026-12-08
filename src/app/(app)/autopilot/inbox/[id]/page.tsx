import type { Metadata } from "next";
import { InboxEmailView } from "@/components/inbox/InboxEmailView";
import { pageMetadata } from "@/lib/seo/site";

export const metadata: Metadata = pageMetadata({ title: "Email", description: "One email and its reply." });

export default async function InboxEmailPage({ params }: PageProps<"/autopilot/inbox/[id]">) {
  const { id } = await params;
  return <InboxEmailView id={id} />;
}
