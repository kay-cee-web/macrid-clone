import type { Metadata } from "next";
import { ValueView } from "@/components/autopilot/value/ValueView";
import { pageMetadata } from "@/lib/seo/site";

export const metadata: Metadata = pageMetadata({
  title: "Value",
  description: "Hours saved and money collected by your automations.",
  path: "/autopilot/value",
});

export default function ValuePage() {
  return <ValueView />;
}
