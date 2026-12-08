import { Ban, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";
import { Pill } from "@/components/ui/Pill";
import { mailingStatus } from "@/data/campaigns";
import { isCancellable, isDraft } from "@/lib/campaigns/newsletter";
import { formatDateTime } from "@/lib/format";
import type { Mailing } from "@/types/newsletter";

type MailingRowProps = {
  mailing: Mailing;
  /** The newsletter it's an issue of, or "One-send". */
  label: string;
  busy: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onCancel: () => void;
};

/** One send: what, to how many, how it went. Drafts edit and delete; scheduled or sending ones cancel. */
export function MailingRow({ mailing, label, busy, onEdit, onDelete, onCancel }: MailingRowProps) {
  const status = mailingStatus(mailing.status);
  const when = formatDateTime(mailing.sentAt || mailing.scheduledAt || mailing.createdAt);
  const counts = mailing.recipients
    ? [
        `${mailing.sentCount.toLocaleString()} of ${mailing.recipients.toLocaleString()} sent`,
        mailing.failedCount && `${mailing.failedCount.toLocaleString()} failed`,
        mailing.suppressedCount && `${mailing.suppressedCount.toLocaleString()} unsubscribed, left out`,
      ].filter(Boolean).join(" · ")
    : "";

  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-1.5 px-4 py-3">
      <div className="grid min-w-0 flex-1 basis-64 gap-0.5">
        <span className="truncate text-sm font-medium text-ink">{mailing.subject || "(no subject)"}</span>
        <span className="truncate text-xs text-muted">{[label, counts].filter(Boolean).join(" · ")}</span>
        {mailing.error && <span className="text-xs text-bad">{mailing.error}</span>}
      </div>
      <Pill tone={status.tone} dot>{status.label}</Pill>
      <span className="w-32 font-mono text-xs text-faint">{when}</span>
      <span className="flex items-center gap-1">
        {isDraft(mailing) && (
          <>
            <IconButton label="Edit" size="sm" onClick={onEdit}><Pencil /></IconButton>
            <IconButton label="Delete" size="sm" disabled={busy} onClick={onDelete}><Trash2 /></IconButton>
          </>
        )}
        {isCancellable(mailing) && (
          <Button variant="ghost" size="sm" loading={busy} icon={<Ban className="size-3.5" />} onClick={onCancel}>Cancel</Button>
        )}
      </span>
    </li>
  );
}
