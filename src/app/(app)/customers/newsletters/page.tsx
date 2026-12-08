import type { Metadata } from "next";
import { NewslettersView } from "@/components/newsletters/NewslettersView";
import { pageMetadata } from "@/lib/seo/site";

export const metadata: Metadata = pageMetadata({
  title: "Newsletters & one-sends",
  description: "Newsletters with a signup link, and one-off emails to a list.",
  path: "/customers/newsletters",
});

export default function NewslettersPage() {
  return <NewslettersView />;
}
