import { redirect } from "next/navigation";

/**
 * The Notifications page is gone (handoff v2, 2026-12-09): alerts show in
 * Briefing. Links already sent in emails and chat still land somewhere useful.
 */
export default function NotificationsRedirect() {
  redirect("/briefing");
}
