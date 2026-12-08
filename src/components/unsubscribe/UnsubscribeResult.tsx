"use client";

import { CircleAlert, MailCheck } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Spinner } from "@/components/ui/Spinner";
import { useAsync } from "@/hooks/useAsync";
import { unsubscribe } from "@/services/unsubscribe";

const MISSING_EMAIL = "This link is missing the email address. Use the full link from the email.";

/**
 * Unsubscribes on arrival, as the handoff asks: the link in the email is the
 * request. Read by a customer of the sender, not a Dexisphere user, so it says
 * what happened and nothing more.
 */
export function UnsubscribeResult({ trackCode, email }: { trackCode: string; email: string }) {
  const result = useAsync<string>(
    () => {
      if (!email) return Promise.reject(new Error(MISSING_EMAIL));
      return unsubscribe(trackCode, email).catch((err: unknown) => {
        console.error("Unsubscribe failed", err);
        throw err;
      });
    },
    [trackCode, email],
    "Could not unsubscribe you",
  );

  return (
    <Card floating className="grid w-full max-w-sm justify-items-center gap-3 px-6 py-10 text-center">
      {result.status === "loading" ? (
        <>
          <Spinner className="size-6 text-muted" label="Unsubscribing" />
          <p className="text-sm text-muted">Unsubscribing…</p>
        </>
      ) : result.status === "error" ? (
        <>
          <span className="grid size-11 place-items-center rounded-[12px] bg-bad-soft text-bad [&_svg]:size-5">
            <CircleAlert aria-hidden />
          </span>
          <h1 className="text-lg font-semibold">Couldn&apos;t unsubscribe you</h1>
          <p className="text-sm text-muted">{result.error}</p>
        </>
      ) : (
        <>
          <span className="grid size-11 place-items-center rounded-[12px] bg-good-soft text-good [&_svg]:size-5">
            <MailCheck aria-hidden />
          </span>
          <h1 className="text-lg font-semibold">You&apos;re unsubscribed</h1>
          <p className="text-sm text-muted">You won&apos;t get these emails any more.</p>
        </>
      )}
    </Card>
  );
}
