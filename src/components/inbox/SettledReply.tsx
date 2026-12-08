import { CircleCheck, MailX } from "lucide-react";
import { formatDateTime } from "@/lib/format";
import type { InboxEmail } from "@/types/inbox";

/** What went out (or that nothing needed to): read-only once the email is handled. */
export function SettledReply({ email }: { email: InboxEmail }) {
  if (email.status === "dismissed") {
    return (
      <p className="flex items-center gap-2 rounded-[14px] border border-line bg-surface px-4 py-3 text-sm text-muted">
        <MailX className="size-4 shrink-0" aria-hidden />
        Marked as no reply needed.
      </p>
    );
  }

  const when = formatDateTime(email.sentAt);
  return (
    <section aria-label="Reply sent" className="grid gap-3 rounded-[14px] border border-line bg-surface p-4 sm:p-5">
      <p className="flex items-center gap-2 text-sm text-good">
        <CircleCheck className="size-4 shrink-0" aria-hidden />
        {email.status === "auto_sent" ? "Sent on its own" : "Sent"}
        {when && <span className="text-muted">· {when}</span>}
      </p>
      {email.draftSubject && <p className="text-sm font-medium text-ink">{email.draftSubject}</p>}
      {email.draftBody && <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-muted">{email.draftBody}</p>}
    </section>
  );
}
