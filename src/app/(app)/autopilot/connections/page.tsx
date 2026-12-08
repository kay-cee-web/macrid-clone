import type { Metadata } from "next";
import { Suspense } from "react";
import { ConnectionsView } from "@/components/connections/ConnectionsView";
import { pageMetadata } from "@/lib/seo/site";

export const metadata: Metadata = pageMetadata({
  title: "Connections",
  description: "Creativeklux, Woxelo, Ebunode and any API your automations work in.",
  path: "/autopilot/connections",
});

/** The backend sends one-click connect back here (`?connected=` / `?connect_error=`), so the path is fixed. */
export default function ConnectionsPage() {
  return (
    <Suspense>
      <ConnectionsView />
    </Suspense>
  );
}
