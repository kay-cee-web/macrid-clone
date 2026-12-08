import type { Metadata } from "next";
import { UnsubscribeResult } from "@/components/unsubscribe/UnsubscribeResult";
import { pageMetadata } from "@/lib/seo/site";

export const metadata: Metadata = pageMetadata({
  title: "Unsubscribe",
  description: "Stop getting these emails.",
});

/**
 * `app.dexisphere.com/api/unsubscribe/{track_code}?email=…` — the backend puts
 * this exact path in every marketing email, so it lives here, outside the
 * signed-in shell. It's a page, not a route handler: `/api` is only a folder
 * name in the App Router.
 */
export default async function UnsubscribePage({ params, searchParams }: PageProps<"/api/unsubscribe/[trackCode]">) {
  const { trackCode } = await params;
  const { email } = await searchParams;
  const raw = Array.isArray(email) ? email[0] : email;
  // A query string decodes "+" as a space, and an address can't hold a space,
  // so an unencoded plus-address (name+tag@…) is put back as it was sent.
  const address = (raw ?? "").trim().replace(/ /g, "+");

  return (
    <main className="grid min-h-dvh place-items-center px-4 py-10">
      <UnsubscribeResult trackCode={trackCode} email={address} />
    </main>
  );
}
