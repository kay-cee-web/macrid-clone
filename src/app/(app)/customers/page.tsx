import { redirect } from "next/navigation";

/**
 * The backend's "customers were added" notification links to `/customers`; the
 * list lives under Records. `/customers/*` stays free for Customers & campaigns.
 */
export default function CustomersRedirect() {
  redirect("/records/customers");
}
