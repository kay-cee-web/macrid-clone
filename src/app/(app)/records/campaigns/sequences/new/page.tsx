import type { Metadata } from "next";
import { SequenceDetailView } from "@/components/sequences/SequenceDetailView";
import { pageMetadata } from "@/lib/seo/site";

export const metadata: Metadata = pageMetadata({ title: "New sequence", description: "Build a follow-up sequence step by step." });

export default function NewSequencePage() {
  return <SequenceDetailView id={null} />;
}
