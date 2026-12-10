import { redirect } from "next/navigation";
import { INBOX_SETUP_HREF, inboxSetupHref } from "@/data/inbox";

/**
 * Autopilot's pages are gone (handoff v2, 2026-12-09); everything moved into
 * screens the app already had. Links already sent in emails, chat and
 * notifications land on the screen that took each one over.
 */
const MOVED: Record<string, string> = {
  automations: "/records/schedules",
  runs: "/records/schedules",
  fixes: "/briefing",
  suggestions: "/briefing",
  value: "/briefing",
  inbox: "/briefing",
  employees: "/agents/all",
  connections: "/agents/all",
};

export default async function AutopilotRedirect({ params, searchParams }: PageProps<"/autopilot/[[...rest]]">) {
  const [section = "", child = ""] = (await params).rest ?? [];
  if (section === "inbox" && child === "setup") {
    const { mailbox } = await searchParams;
    const id = Array.isArray(mailbox) ? mailbox[0] : mailbox;
    redirect(id ? inboxSetupHref(id) : INBOX_SETUP_HREF);
  }
  if (section === "employees" && child === "hire") redirect("/agents/workbench");
  redirect(MOVED[section] ?? "/briefing");
}
