import { redirect } from "next/navigation";

/**
 * Records' sections are their own routes. The backend's notification links name
 * one as a query (`/records?tab=payments`, `/records?tab=customers`), so a known
 * `tab` lands on its section; anything else opens Lists.
 */
const SECTIONS = new Set(["lists", "customers", "leads", "tasks", "appointments", "campaigns", "schedules", "payments", "media"]);

export default async function RecordsPage({ searchParams }: PageProps<"/records">) {
  const { tab } = await searchParams;
  redirect(`/records/${typeof tab === "string" && SECTIONS.has(tab) ? tab : "lists"}`);
}
