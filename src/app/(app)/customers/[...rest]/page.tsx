import { redirect } from "next/navigation";
import { FORMS_HREF, NEW_SEQUENCE_HREF, NEWSLETTERS_HREF, SEQUENCES_HREF, formHref, sequenceHref } from "@/data/campaigns";

/**
 * The Customers & campaigns pages moved into Records (handoff v2, 2026-12-09):
 * forms under Customers, sequences, newsletters and one-sends as Campaigns
 * sub-tabs, replies waiting for a yes in Briefing. Links already sent in mail,
 * chat and notifications land on the screen that took each one over.
 * `/customers` itself is its own redirect, to Records › Customers.
 */
export default async function CustomersRedirect({ params }: PageProps<"/customers/[...rest]">) {
  const [section = "", id = ""] = (await params).rest;
  if (section === "forms") redirect(id ? formHref(id) : FORMS_HREF);
  if (section === "sequences") redirect(id === "new" ? NEW_SEQUENCE_HREF : id ? sequenceHref(id) : SEQUENCES_HREF);
  if (section === "newsletters") redirect(NEWSLETTERS_HREF);
  if (section === "replies") redirect("/briefing");
  redirect("/records/customers");
}
