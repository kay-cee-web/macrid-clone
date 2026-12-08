import { redirect } from "next/navigation";

/** The backend's notification links say `/payments`; the page lives under Records. */
export default function PaymentsRedirect() {
  redirect("/records/payments");
}
