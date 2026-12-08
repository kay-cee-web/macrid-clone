import type { Metadata } from "next";
import { Suspense } from "react";
import { NewAutomationView } from "@/components/autopilot/builder/NewAutomationView";
import { pageMetadata } from "@/lib/seo/site";

export const metadata: Metadata = pageMetadata({ title: "New automation", description: "Describe it, check the plan, test it and turn it on." });

/** `?prompt=` builds on arrival; `?id=` reopens a draft. */
export default function NewAutomationPage() {
  return (
    <Suspense>
      <NewAutomationView />
    </Suspense>
  );
}
