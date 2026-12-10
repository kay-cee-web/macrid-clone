import type { Metadata } from "next";
import { Suspense } from "react";
import { CustomersView } from "@/components/records/CustomersView";
import { pageMetadata } from "@/lib/seo/site";

export const metadata: Metadata = pageMetadata({
  title: "Customers",
  description: "Every customer in your workspace, with its list and status, and the ones your forms brought in.",
  path: "/records/customers",
});

export default function RecordCustomersPage() {
  return (
    <Suspense>
      <CustomersView />
    </Suspense>
  );
}
