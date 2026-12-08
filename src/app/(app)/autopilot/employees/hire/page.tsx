import type { Metadata } from "next";
import { HireView } from "@/components/employees/HireView";
import { pageMetadata } from "@/lib/seo/site";

export const metadata: Metadata = pageMetadata({ title: "Hire", description: "Hire an AI employee for a role." });

export default function HirePage() {
  return <HireView />;
}
