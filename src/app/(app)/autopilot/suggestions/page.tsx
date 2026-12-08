import type { Metadata } from "next";
import { SuggestionsView } from "@/components/autopilot/suggestions/SuggestionsView";
import { pageMetadata } from "@/lib/seo/site";

export const metadata: Metadata = pageMetadata({
  title: "Suggestions",
  description: "Things you keep doing by hand, ready to automate.",
  path: "/autopilot/suggestions",
});

export default function SuggestionsPage() {
  return <SuggestionsView />;
}
