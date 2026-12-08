import { redirect } from "next/navigation";

/** The backend's notification links say `/appointments`; the page lives under Records. */
export default function AppointmentsRedirect() {
  redirect("/records/appointments");
}
