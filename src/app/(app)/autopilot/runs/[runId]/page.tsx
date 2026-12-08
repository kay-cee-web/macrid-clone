import type { Metadata } from "next";
import { RunDetailView } from "@/components/autopilot/runs/RunDetailView";
import { pageMetadata } from "@/lib/seo/site";

export const metadata: Metadata = pageMetadata({ title: "Run", description: "One run of an automation, step by step." });

export default async function RunPage({ params }: PageProps<"/autopilot/runs/[runId]">) {
  const { runId } = await params;
  return <RunDetailView runId={runId} />;
}
