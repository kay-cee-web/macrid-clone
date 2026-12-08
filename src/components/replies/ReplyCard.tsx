"use client";

import { useState } from "react";
import { Check, X } from "lucide-react";
import { toast } from "sonner";
import { PlaceholderNote } from "@/components/campaigns/PlaceholderNote";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Input } from "@/components/ui/Input";
import { Pill } from "@/components/ui/Pill";
import { Textarea } from "@/components/ui/Textarea";
import { replyStatus } from "@/data/campaigns";
import { extractApiError } from "@/lib/api/errors";
import { formatDateTime, timeAgo } from "@/lib/format";
import { placeholdersIn } from "@/lib/inbox/text";
import { approveReply, rejectReply, updateReply } from "@/services/replies";
import type { Reply } from "@/types/reply";

type ReplyCardProps = {
  reply: Reply;
  selected: boolean;
  onSelect: (on: boolean) => void;
  /** Why a bulk approve passed over it. */
  skippedReason?: string;
  /** Approved or rejected: it has left the queue. */
  onDone: () => void;
};

const KIND: Record<string, string> = { first_reply: "First reply", sequence: "Sequence email" };

/**
 * One email waiting for the user's OK, editable in place. Approving saves any
 * edit first; a [placeholder] left in blocks it. An edited card can't be bulk
 * approved, since that would send the saved text, not what's on screen.
 */
export function ReplyCard({ reply, selected, onSelect, skippedReason, onDone }: ReplyCardProps) {
  const [subject, setSubject] = useState(reply.subject);
  const [body, setBody] = useState(reply.body);
  const [busy, setBusy] = useState<"" | "approve" | "reject" | "save">("");
  const pending = reply.status === "pending";
  const dirty = subject !== reply.subject || body !== reply.body;
  const placeholders = placeholdersIn(subject, body);
  const status = replyStatus(reply.status);

  const edit = (apply: () => void) => {
    apply();
    if (selected) onSelect(false);
  };

  async function act(kind: "approve" | "reject" | "save") {
    setBusy(kind);
    try {
      if (dirty && kind !== "reject") await updateReply(reply.id, { subject: subject.trim(), body });
      if (kind === "save") toast.success("Saved.");
      else toast.success(await (kind === "approve" ? approveReply(reply.id) : rejectReply(reply.id)));
      console.log(`✅ Reply ${kind}`, { id: reply.id });
      onDone();
    } catch (err) {
      toast.error(extractApiError(err, `Could not ${kind} the reply`));
    } finally {
      setBusy("");
    }
  }

  return (
    <li className="grid gap-3 rounded-[14px] border border-line bg-surface p-4">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        {pending && (
          <Checkbox id={`reply-select-${reply.id}`} label={<span className="sr-only">Select the reply to {reply.email}</span>}
            checked={selected} disabled={dirty} title={dirty ? "Edited: approve it on its own" : undefined}
            onChange={(e) => onSelect(e.target.checked)} />
        )}
        <span className="min-w-0 flex-1 truncate text-sm">
          <span className="font-medium text-ink">{reply.name || reply.email}</span>
          {reply.name && <span className="text-muted"> &lt;{reply.email}&gt;</span>}
        </span>
        {KIND[reply.kind] && <Pill>{KIND[reply.kind]}</Pill>}
        {!pending && <Pill tone={status.tone} dot>{status.label}</Pill>}
        <span className="font-mono text-xs text-faint">{timeAgo(reply.createdAt)}</span>
      </div>

      {pending ? (
        <>
          <Input aria-label="Subject" value={subject} onChange={(e) => edit(() => setSubject(e.target.value))} className="h-9" />
          <Textarea aria-label="Message" rows={6} value={body} onChange={(e) => edit(() => setBody(e.target.value))}
            className={placeholders.length ? "border-warn" : undefined} />
          <PlaceholderNote placeholders={placeholders} />
          {skippedReason && <p className="text-xs text-bad">{skippedReason}</p>}
          <div className="flex flex-wrap items-center justify-end gap-2">
            {dirty && <Button variant="ghost" size="sm" loading={busy === "save"} disabled={Boolean(busy)} onClick={() => void act("save")}>Save</Button>}
            <Button variant="secondary" size="sm" loading={busy === "reject"} disabled={Boolean(busy)} icon={<X className="size-3.5" />} onClick={() => void act("reject")}>Reject</Button>
            <Button size="sm" loading={busy === "approve"} disabled={Boolean(busy) || placeholders.length > 0} icon={<Check className="size-3.5" />} onClick={() => void act("approve")}>
              Approve &amp; send
            </Button>
          </div>
        </>
      ) : (
        <div className="grid gap-1.5">
          <p className="text-sm font-medium text-ink">{reply.subject}</p>
          <p className="line-clamp-4 whitespace-pre-wrap break-words text-sm text-muted">{reply.body}</p>
          {reply.sentAt && <p className="text-xs text-faint">Sent {formatDateTime(reply.sentAt)}</p>}
          {reply.error && <p className="text-xs text-bad">{reply.error}</p>}
        </div>
      )}
    </li>
  );
}
