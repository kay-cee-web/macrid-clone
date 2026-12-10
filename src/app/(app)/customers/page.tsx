import { redirect } from "next/navigation";

/**
 * The backend's "customers were added" notification links to `/customers`; the
 * list lives under Records. Older `/customers/*` links redirect from `[...rest]`.
 */
export default function CustomersRedirect() {
  redirect("/records/customers");
}
