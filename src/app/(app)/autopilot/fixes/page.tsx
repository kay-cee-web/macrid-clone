import type { Metadata } from "next";
import { FixesView } from "@/components/autopilot/fixes/FixesView";
import { pageMetadata } from "@/lib/seo/site";

export const metadata: Metadata = pageMetadata({
  title: "Fixes",
  description: "What a failed step needs, approved or kept paused.",
  path: "/autopilot/fixes",
});

export default function FixesPage() {
  return <FixesView />;
}
