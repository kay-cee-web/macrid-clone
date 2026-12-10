import type { Metadata } from "next";
import { FormDetailView } from "@/components/capture/FormDetailView";
import { pageMetadata } from "@/lib/seo/site";

export const metadata: Metadata = pageMetadata({ title: "Form", description: "Connect a form and see what it captured." });

export default async function FormPage({ params }: PageProps<"/records/customers/forms/[id]">) {
  const { id } = await params;
  return <FormDetailView id={id} />;
}
