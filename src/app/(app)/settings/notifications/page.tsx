import { redirect } from "next/navigation";

/** The handoff's path for this screen; settings sections here are `?section=`. */
export default function NotificationSettingsRedirect() {
  redirect("/settings?section=notifications");
}
