import { redirect } from "next/navigation";

/**
 * The Replies page is gone (handoff v2, 2026-12-09): replies waiting for a yes
 * are Briefing items now, with Approve & send and Reject on each card.
 */
export default function RepliesRedirect() {
  redirect("/briefing");
}
