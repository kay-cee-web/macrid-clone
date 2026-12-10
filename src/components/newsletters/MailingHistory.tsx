"use client";

import { useState } from "react";
import { CircleAlert, Mails } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { EmptyState } from "@/components/ui/EmptyState";
import { FilterChips } from "@/components/ui/FilterChips";
import { Pagination } from "@/components/ui/Pagination";
import { Skeleton } from "@/components/ui/Skeleton";
import { useAsync } from "@/hooks/useAsync";
import { extractApiError } from "@/lib/api/errors";
import { cancelMailing, deleteMailing, fetchMailings } from "@/services/mailings";
import type { Mailing, Newsletter } from "@/types/newsletter";
import { MailingRow } from "./MailingRow";

const KINDS = [
  { value: "", label: "Everything" },
  { value: "newsletter", label: "Newsletter issues" },
  { value: "one_send", label: "One-sends" },
];

type MailingHistoryProps = {
  /** Show only issues or only one-sends, without the chips. */
  kind?: "newsletter" | "one_send";
  newsletters: Newsletter[];
  /** Bump to read again after the editor saved or sent. */
  refreshKey: number;
  onEdit: (mailing: Mailing) => void;
};

/** Every issue and one-send, newest first, filtered and paged on the server. */
export function MailingHistory({ kind: fixed, newsletters, refreshKey, onEdit }: MailingHistoryProps) {
  const [chosen, setKind] = useState("");
  const kind = fixed ?? chosen;
  const [page, setPage] = useState(1);
  const [busy, setBusy] = useState("");
  const [removing, setRemoving] = useState<Mailing | null>(null);
  const list = useAsync(() => fetchMailings({ kind, page }), [kind, page, refreshKey], "Could not load your sends");
  const names = new Map(newsletters.map((newsletter) => [newsletter.id, newsletter.name]));
  const items = list.data?.items ?? [];

  async function act(mailing: Mailing, action: "delete" | "cancel"): Promise<boolean> {
    setBusy(mailing.id);
    try {
      if (action === "delete") {
        await deleteMailing(mailing.id);
        toast.success("Draft deleted.");
      } else {
        toast.success(await cancelMailing(mailing.id));
      }
      list.reload();
      return true;
    } catch (err) {
      toast.error(extractApiError(err, action === "delete" ? "Could not delete the draft" : "Could not cancel the send"));
      return false;
    } finally {
      setBusy("");
    }
  }

  return (
    <div className="grid gap-3">
      {!fixed && <FilterChips label="Show" value={kind} items={KINDS} onChange={(next) => { setKind(next); setPage(1); }} />}
      {list.status === "loading" ? (
        <div className="grid gap-2">{[0, 1, 2].map((n) => <Skeleton key={n} className="h-14 rounded-[14px]" />)}</div>
      ) : list.status === "error" ? (
        <EmptyState tone="bad" icon={<CircleAlert />} title="Couldn't load your sends" description={list.error}
          action={<Button variant="secondary" size="sm" onClick={list.reload}>Try again</Button>} />
      ) : items.length ? (
        <ul className="divide-y divide-line overflow-hidden rounded-[14px] border border-line bg-surface">
          {items.map((mailing) => (
            <MailingRow
              key={mailing.id}
              mailing={mailing}
              label={mailing.newsletterId ? names.get(mailing.newsletterId) ?? "Newsletter issue" : "One-send"}
              busy={busy === mailing.id}
              onEdit={() => onEdit(mailing)}
              onDelete={() => setRemoving(mailing)}
              onCancel={() => void act(mailing, "cancel")}
            />
          ))}
        </ul>
      ) : (
        <EmptyState icon={<Mails />} title="Nothing sent yet" />
      )}
      <Pagination page={page} pageCount={list.data?.lastPage ?? 1} onPage={setPage} label="Send pages" className="justify-self-center" />
      {removing && (
        <ConfirmModal
          title="Delete this draft?"
          description={removing.subject || "It hasn't been sent, so nobody will notice."}
          confirmLabel="Delete"
          onClose={() => setRemoving(null)}
          onConfirm={() => act(removing, "delete")}
        />
      )}
    </div>
  );
}
