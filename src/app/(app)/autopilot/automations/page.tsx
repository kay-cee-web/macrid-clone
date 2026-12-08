import type { Metadata } from "next";
import { AutomationsView } from "@/components/autopilot/AutomationsView";
import { pageMetadata } from "@/lib/seo/site";

export const metadata: Metadata = pageMetadata({
  title: "Automations",
  description: "Describe a process in plain English and Dexisphere runs it for you.",
  path: "/autopilot/automations",
});

export default function AutomationsPage() {
  return <AutomationsView />;
}
