"use client";

import { useState } from "react";
import { CheckCheck, CircleAlert, MailCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { EmptyState } from "@/components/ui/EmptyState";
import { FilterChips } from "@/components/ui/FilterChips";
import { Pagination } from "@/components/ui/Pagination";
import { Select } from "@/components/ui/Select";
import { Skeleton } from "@/components/ui/Skeleton";
import { useAsync } from "@/hooks/useAsync";
import { extractApiError } from "@/lib/api/errors";
import { refreshNavBadges } from "@/lib/ui/navBadges";
import { approveReplies, fetchReplies } from "@/services/replies";
import { ReplyCard } from "./ReplyCard";

const TABS = [
  { value: "pending", label: "Waiting" },
  { value: "sent", label: "Sent" },
  { value: "failed", label: "Failed" },
];
const KINDS = [
  { value: "", label: "Everything" },
  { value: "first_reply", label: "First replies" },
  { value: "sequence", label: "Sequence emails" },
];

/**
 * Customers & campaigns → Replies (handoff 2026-12-07): the emails waiting for
 * an OK, one at a time or several at once. Paged on the server.
 */
export function RepliesView() {
  const [status, setStatus] = useState("pending");
  const [kind, setKind] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [skipped, setSkipped] = useState<Record<string, string>>({});
  const [approving, setApproving] = useState(false);
  const list = useAsync(() => fetchReplies({ status, kind, page }), [status, kind, page], "Could not load your replies");
  const items = list.data?.items ?? [];
  const waiting = status === "pending";

  const select = (id: string, on: boolean) =>
    setSelected((current) => {
      const next = new Set(current);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });
  const reset = () => {
    setSelected(new Set());
    setSkipped({});
    list.reload();
    void refreshNavBadges();
  };

  async function approveSelected() {
    setApproving(true);
    try {
      const result = await approveReplies([...selected]);
      console.log("✅ Replies approved", result);
      setSelected(new Set());
      list.reload();
      void refreshNavBadges();
      setSkipped(Object.fromEntries(result.skipped.map((row) => [row.id, row.reason])));
      const left = result.skipped.length ? ` ${result.skipped.length} need a fix first.` : "";
      toast.success(`${result.approved.toLocaleString()} approved.${left}`);
    } catch (err) {
      toast.error(extractApiError(err, "Could not approve the replies"));
    } finally {
      setApproving(false);
    }
  }

  const all = items.length > 0 && items.every((reply) => selected.has(reply.id));

  return (
    <div className="mx-auto grid w-full max-w-4xl content-start gap-6 px-4 pb-16 pt-8 sm:px-6">
      <header className="grid gap-1">
        <h1 className="font-sans text-2xl font-normal tracking-normal text-ink">Replies</h1>
        <p className="text-sm text-muted">
          {list.data?.waiting ? `${list.data.waiting.toLocaleString()} waiting for your OK.` : "Emails that wait for your OK before they go."}
        </p>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <FilterChips label="Show" value={status} items={TABS} onChange={(next) => { setStatus(next); setPage(1); setSelected(new Set()); }} />
        <Select aria-label="Kind" className="w-44" value={kind} onChange={(e) => { setKind(e.target.value); setPage(1); }}>
          {KINDS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </Select>
      </div>

      {waiting && items.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-line bg-surface px-4 py-2.5">
          <Checkbox id="replies-all" label="Select all on this page" checked={all}
            onChange={(e) => setSelected(e.target.checked ? new Set(items.map((reply) => reply.id)) : new Set())} />
          <Button size="sm" loading={approving} disabled={!selected.size} icon={<CheckCheck className="size-4" />} onClick={() => void approveSelected()}>
            Approve selected{selected.size ? ` (${selected.size})` : ""}
          </Button>
        </div>
      )}

      {list.status === "loading" ? (
        <div className="grid gap-3">{[0, 1, 2].map((n) => <Skeleton key={n} className="h-48 rounded-[14px]" />)}</div>
      ) : list.status === "error" ? (
        <EmptyState tone="bad" icon={<CircleAlert />} title="Couldn't load your replies" description={list.error}
          action={<Button variant="secondary" size="sm" onClick={list.reload}>Try again</Button>} />
      ) : items.length ? (
        <ul className="grid gap-3">
          {items.map((reply) => (
            <ReplyCard key={reply.id} reply={reply} selected={selected.has(reply.id)} onSelect={(on) => select(reply.id, on)}
              skippedReason={skipped[reply.id]} onDone={reset} />
          ))}
        </ul>
      ) : (
        <EmptyState icon={<MailCheck />} title={waiting ? "Nothing waiting for you" : status === "sent" ? "Nothing sent yet" : "Nothing failed"} />
      )}

      <Pagination page={page} pageCount={list.data?.lastPage ?? 1} onPage={setPage} label="Reply pages" className="justify-self-center" />
    </div>
  );
}
