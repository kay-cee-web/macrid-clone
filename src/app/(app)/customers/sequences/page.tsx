import type { Metadata } from "next";
import { SequencesView } from "@/components/sequences/SequencesView";
import { pageMetadata } from "@/lib/seo/site";

export const metadata: Metadata = pageMetadata({
  title: "Sequences",
  description: "Follow-up emails that stop the moment someone replies.",
  path: "/customers/sequences",
});

export default function SequencesPage() {
  return <SequencesView />;
}
