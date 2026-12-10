import type { Metadata } from "next";
import { SequenceDetailView } from "@/components/sequences/SequenceDetailView";
import { pageMetadata } from "@/lib/seo/site";

export const metadata: Metadata = pageMetadata({ title: "Sequence", description: "A follow-up sequence: its steps and the people on it." });

export default async function SequencePage({ params }: PageProps<"/records/campaigns/sequences/[id]">) {
  const { id } = await params;
  return <SequenceDetailView id={id} />;
}
