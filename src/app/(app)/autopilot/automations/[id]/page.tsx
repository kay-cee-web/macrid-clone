import type { Metadata } from "next";
import { AutomationDetailView } from "@/components/autopilot/detail/AutomationDetailView";
import { pageMetadata } from "@/lib/seo/site";

export const metadata: Metadata = pageMetadata({ title: "Automation", description: "An automation's flow, runs, versions and plan." });

/** Notification links point here (`/autopilot/automations/{id}`). */
export default async function AutomationPage({ params }: PageProps<"/autopilot/automations/[id]">) {
  const { id } = await params;
  return <AutomationDetailView id={id} />;
}
