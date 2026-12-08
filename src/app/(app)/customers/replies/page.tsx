import type { Metadata } from "next";
import { RepliesView } from "@/components/replies/RepliesView";
import { pageMetadata } from "@/lib/seo/site";

export const metadata: Metadata = pageMetadata({
  title: "Replies",
  description: "First replies and sequence emails waiting for your OK.",
  path: "/customers/replies",
});

export default function RepliesPage() {
  return <RepliesView />;
}
