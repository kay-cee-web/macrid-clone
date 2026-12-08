"use client";

import { useState } from "react";
import { CircleAlert, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { FilterChips } from "@/components/ui/FilterChips";
import { Pagination } from "@/components/ui/Pagination";
import { Skeleton } from "@/components/ui/Skeleton";
import { useAsync } from "@/hooks/useAsync";
import { extractApiError } from "@/lib/api/errors";
import { refreshNavBadges } from "@/lib/ui/navBadges";
import { approveFix, fetchFixes, rejectFix } from "@/services/automationFixes";
import { FixCard } from "./FixCard";

const TABS = [
  { value: "proposed", label: "Needs you" },
  { value: "", label: "All" },
];

/** Autopilot → Fixes (handoff 2026-12-07): what a failed step needs, approved or kept paused here. */
export function FixesView() {
  const [status, setStatus] = useState("proposed");
  const [page, setPage] = useState(1);
  const [busy, setBusy] = useState<{ id: string; action: "approve" | "reject" } | null>(null);
  const list = useAsync(() => fetchFixes({ status, page }), [status, page], "Could not load the fixes");
  const items = list.data?.fixes.items ?? [];

  async function act(id: string, action: "approve" | "reject") {
    setBusy({ id, action });
    try {
      toast.success(await (action === "approve" ? approveFix(id) : rejectFix(id)));
      console.log(action === "approve" ? "✅ Fix approved" : "⏸️ Fix kept paused", { id });
      list.reload();
      void refreshNavBadges();
    } catch (err) {
      toast.error(extractApiError(err, action === "approve" ? "Could not apply the fix" : "Could not update the fix"));
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="mx-auto grid w-full max-w-4xl content-start gap-6 px-4 pb-16 pt-8 sm:px-6">
      <header className="grid gap-1">
        <h1 className="font-sans text-2xl font-normal tracking-normal text-ink">Fixes</h1>
        <p className="text-sm text-muted">When a step fails, a fix is proposed here. Most are applied on their own.</p>
      </header>
      <FilterChips label="Show" value={status} items={TABS} onChange={(next) => { setStatus(next); setPage(1); }} />

      {list.status === "error" && !list.data ? (
        <EmptyState tone="bad" icon={<CircleAlert />} title="Couldn't load the fixes" description={list.error}
          action={<Button variant="secondary" size="sm" onClick={list.reload}>Try again</Button>} />
      ) : !list.data ? (
        <div className="grid gap-3">{[0, 1].map((n) => <Skeleton key={n} className="h-40 rounded-[14px]" />)}</div>
      ) : items.length ? (
        <ul className="grid gap-3">
          {items.map((fix) => (
            <FixCard key={fix.id} fix={fix} busy={busy?.id === fix.id ? busy.action : ""}
              onApprove={() => void act(fix.id, "approve")} onReject={() => void act(fix.id, "reject")} />
          ))}
        </ul>
      ) : (
        <EmptyState icon={<ShieldCheck />} title={status ? "Nothing needs you" : "No fixes yet"} />
      )}
      <Pagination page={page} pageCount={list.data?.fixes.lastPage ?? 1} onPage={setPage} label="Fix pages" className="justify-self-center" />
    </div>
  );
}
