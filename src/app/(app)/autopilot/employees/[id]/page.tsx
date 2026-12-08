import type { Metadata } from "next";
import { EmployeeDetailView } from "@/components/employees/EmployeeDetailView";
import { pageMetadata } from "@/lib/seo/site";

export const metadata: Metadata = pageMetadata({ title: "Employee", description: "One AI employee: their job, shifts and reports." });

export default async function EmployeePage({ params }: PageProps<"/autopilot/employees/[id]">) {
  const { id } = await params;
  return <EmployeeDetailView id={id} />;
}
