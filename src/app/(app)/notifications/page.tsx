import type { Metadata } from "next";
import { NotificationsView } from "@/components/notifications/NotificationsView";
import { pageMetadata } from "@/lib/seo/site";

export const metadata: Metadata = pageMetadata({
  title: "Notifications",
  description: "Everything Dexisphere told you about: payments, customers, inbox, campaigns and Autopilot.",
  path: "/notifications",
});

export default function NotificationsPage() {
  return <NotificationsView />;
}
