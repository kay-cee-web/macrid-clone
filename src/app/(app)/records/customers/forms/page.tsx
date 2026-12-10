import type { Metadata } from "next";
import { FormsView } from "@/components/capture/FormsView";
import { pageMetadata } from "@/lib/seo/site";

export const metadata: Metadata = pageMetadata({
  title: "Forms",
  description: "Forms that turn every submission into a scored customer with a reply drafted.",
  path: "/records/customers/forms",
});

export default function FormsPage() {
  return <FormsView />;
}
