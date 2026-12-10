"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { buttonStyles } from "@/components/ui/button-styles";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { Pill } from "@/components/ui/Pill";
import { Skeleton } from "@/components/ui/Skeleton";
import { inboxSetupHref } from "@/data/inbox";
import { useAsync } from "@/hooks/useAsync";
import { extractApiError } from "@/lib/api/errors";
import { deleteMailbox, fetchMailboxes, testMailbox, type Mailbox } from "@/services/mailboxes";

type MailboxListProps = {
  /** Bump to read again (after a mailbox was added). */
  refreshKey?: number;
  /** After a remove: whoever shows connector status reads it again. */
  onChanged: () => void;
};

/**
 * Every connected mailbox (`GET /mailboxes`), each testable and removable on
 * its own. "Assistant on" (handoff v2) links to that mailbox's inbox assistant;
 * one without it offers to set it up. Shared by Settings › Mailboxes and the
 * Plugins dialog.
 */
export function MailboxList({ refreshKey = 0, onChanged }: MailboxListProps) {
  const mailboxes = useAsync(fetchMailboxes, [refreshKey], "Could not load your mailboxes");
  const [testing, setTesting] = useState<string | null>(null);
  const [removing, setRemoving] = useState<Mailbox | null>(null);
  const rows = mailboxes.data ?? [];

  async function test(mailbox: Mailbox) {
    setTesting(mailbox.id);
    try {
      toast.success(await testMailbox(mailbox.id));
    } catch (err) {
      toast.error(extractApiError(err, `${mailbox.email} didn't answer`));
    } finally {
      setTesting(null);
      mailboxes.reload();
    }
  }

  if (mailboxes.status === "error" && !mailboxes.data) {
    return (
      <div role="alert" className="grid justify-items-start gap-3 text-sm text-bad">
        {mailboxes.error}
        <Button size="sm" variant="secondary" onClick={mailboxes.reload}>Try again</Button>
      </div>
    );
  }
  if (!mailboxes.data) return <div className="grid gap-2"><Skeleton className="h-14" /><Skeleton className="h-14" /></div>;
  if (!rows.length) return <p className="text-sm text-muted">No mailboxes are connected.</p>;

  return (
    <>
      <ul className="grid divide-y divide-line rounded-xl border border-line bg-surface">
        {rows.map((mailbox) => (
          <li key={mailbox.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3">
            <div className="grid min-w-0 flex-1 basis-48 gap-1">
              <span className="truncate text-sm font-medium text-ink">{mailbox.email || "Unnamed mailbox"}</span>
              <span className="flex flex-wrap items-center gap-2">
                {mailbox.active ? <Pill tone="good" dot>Working</Pill> : <Pill tone="bad" dot>Not working</Pill>}
                {mailbox.assistantOn && (
                  <Link href={inboxSetupHref(mailbox.id)} className="rounded-full hover:opacity-80" title="Open its inbox assistant">
                    <Pill tone="accent">Assistant on</Pill>
                  </Link>
                )}
                {mailbox.provider && <span className="font-mono text-xs text-faint">{mailbox.provider}</span>}
              </span>
              {mailbox.error && <span className="text-xs text-bad">{mailbox.error}</span>}
            </div>
            {!mailbox.assistantOn && (
              <Link href={inboxSetupHref(mailbox.id)} className={buttonStyles({ variant: "ghost", size: "sm" })}>
                Set up assistant
              </Link>
            )}
            <Button size="sm" variant="ghost" loading={testing === mailbox.id} onClick={() => void test(mailbox)}>
              Test
            </Button>
            <Button size="sm" variant="secondary" onClick={() => setRemoving(mailbox)}>Remove</Button>
          </li>
        ))}
      </ul>

      {removing && (
        <ConfirmModal
          title={`Remove ${removing.email || "this mailbox"}?`}
          description="Agents stop reading it. Its mail stays where it is."
          confirmLabel="Remove"
          onClose={() => setRemoving(null)}
          onConfirm={async () => {
            try {
              await deleteMailbox(removing.id);
              toast.success("Mailbox removed.");
              return true;
            } catch (err) {
              toast.error(extractApiError(err, "Could not remove the mailbox"));
              return false;
            } finally {
              mailboxes.reload();
              onChanged();
            }
          }}
        />
      )}
    </>
  );
}
