"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CircleAlert, Sparkles } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { buttonStyles } from "@/components/ui/button-styles";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pill } from "@/components/ui/Pill";
import { Skeleton } from "@/components/ui/Skeleton";
import { INBOX_HREF, inboxStatus, isSettled } from "@/data/inbox";
import { useAsync } from "@/hooks/useAsync";
import { formatDateTime } from "@/lib/format";
import { categoryLabels } from "@/lib/inbox/assistant";
import { plainText } from "@/lib/inbox/text";
import { refreshNavBadges } from "@/lib/ui/navBadges";
import { fetchInboxEmail } from "@/services/inbox";
import { fetchInboxAssistant } from "@/services/inboxAssistant";
import { EmailTriage } from "./EmailTriage";
import { ReplyEditor } from "./ReplyEditor";
import { SettledReply } from "./SettledReply";

/**
 * One sorted email (handoff 2026-12-07): the original on the left, the reply
 * on the right — editable until it's sent or dismissed.
 */
export function InboxEmailView({ id }: { id: string }) {
  const router = useRouter();
  const email = useAsync(() => fetchInboxEmail(id), [id], "Could not open that email");
  const assistant = useAsync(fetchInboxAssistant, [], "Could not load the inbox assistant");
  const item = email.data;

  // This mailbox's own categories; every mailbox's when it isn't listed.
  const categories = useMemo(() => {
    const mailboxes = assistant.data?.mailboxes ?? [];
    const own = mailboxes.filter((mailbox) => mailbox.id === item?.mailboxId);
    return categoryLabels(own.length ? own : mailboxes);
  }, [assistant.data, item?.mailboxId]);

  const back = (
    <Link href={INBOX_HREF} className={buttonStyles({ variant: "ghost", size: "sm", className: "-ml-2 w-fit gap-1.5" })}>
      <ArrowLeft className="size-4" aria-hidden />
      Inbox
    </Link>
  );
  const container = "mx-auto grid w-full max-w-400 content-start gap-6 px-4 pb-16 pt-6 sm:px-6 xl:px-10";

  if (email.status === "error" && !item) {
    return (
      <div className={container}>
        {back}
        <EmptyState tone="bad" icon={<CircleAlert />} title="Couldn't open that email" description={email.error} />
      </div>
    );
  }

  if (!item) {
    return (
      <div className={container}>
        {back}
        <Skeleton className="h-8 w-2/3" />
        <div className="grid gap-6 xl:grid-cols-2">
          <Skeleton className="h-80 rounded-[14px]" />
          <Skeleton className="h-80 rounded-[14px]" />
        </div>
      </div>
    );
  }

  const status = inboxStatus(item.status);
  const received = formatDateTime(item.receivedAt);

  return (
    <div className={container}>
      {back}
      <header className="grid gap-3">
        <h1 className="font-sans text-2xl font-normal tracking-normal text-ink">{item.subject || "(no subject)"}</h1>
        <p className="flex flex-wrap gap-x-2 text-sm text-muted">
          <span className="font-medium text-ink">{item.fromName || item.fromEmail}</span>
          {item.fromName && item.fromEmail && <span>&lt;{item.fromEmail}&gt;</span>}
          {received && <span className="text-faint">· {received}</span>}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <Pill tone={status.tone} dot>
            {status.label}
          </Pill>
          <EmailTriage key={item.id} email={item} categories={categories} />
        </div>
      </header>

      <div className="grid items-start gap-6 xl:grid-cols-2">
        <div className="grid gap-4">
          {item.summary && (
            <p className="flex gap-2.5 rounded-[14px] bg-accent-soft px-4 py-3 text-sm text-ink">
              <Sparkles className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
              {item.summary}
            </p>
          )}
          {item.needsReview && item.reviewReason && <Alert tone="warn">{item.reviewReason}</Alert>}
          {item.status === "failed" && item.error && <Alert>{item.error}</Alert>}
          <article className="whitespace-pre-wrap break-words rounded-[14px] border border-line bg-surface p-4 text-sm leading-relaxed text-ink sm:p-5">
            {plainText(item.body || item.preview) || <span className="text-muted">This email has no text.</span>}
          </article>
        </div>

        {isSettled(item.status) ? (
          <SettledReply email={item} />
        ) : (
          <ReplyEditor
            key={`${item.draftSubject}\u0000${item.draftBody}`}
            email={item}
            onDone={() => {
              void refreshNavBadges();
              router.push(INBOX_HREF);
            }}
            onRewritten={email.reload}
          />
        )}
      </div>
    </div>
  );
}
