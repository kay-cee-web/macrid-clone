import type { Metadata } from "next";
import { EmployeesView } from "@/components/employees/EmployeesView";
import { pageMetadata } from "@/lib/seo/site";

export const metadata: Metadata = pageMetadata({
  title: "Employees",
  description: "AI staff who work shifts on a schedule and report to you after each one.",
  path: "/autopilot/employees",
});

export default function EmployeesPage() {
  return <EmployeesView />;
}
