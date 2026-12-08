import Link from "next/link";
import { Check, Pause } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Pill } from "@/components/ui/Pill";
import { automationHref, fixStatus, runHref } from "@/data/autopilot";
import { timeAgo } from "@/lib/format";
import type { Fix } from "@/types/autopilot";
import { KeyValueRows } from "../KeyValueRows";

type FixCardProps = { fix: Fix; busy: "" | "approve" | "reject"; onApprove: () => void; onReject: () => void };

/** A failed step and what would fix it: the diagnosis, the error (folded away) and the proposed change. */
export function FixCard({ fix, busy, onApprove, onReject }: FixCardProps) {
  const status = fixStatus(fix.status);
  const open = fix.status === "proposed";

  return (
    <li className="grid gap-3 rounded-[14px] border border-line bg-surface p-4">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <Link href={automationHref(fix.automationId)} className="min-w-0 flex-1 truncate text-sm font-medium text-ink hover:underline">
          {fix.automationName || "An automation"}
        </Link>
        <span className="font-mono text-xs text-faint">
          step {fix.stepKey}
          {fix.runId && (
            <> · <Link href={runHref(fix.runId)} className="hover:underline">run {fix.runId}</Link></>
          )}
          {fix.createdAt && ` · ${timeAgo(fix.createdAt)}`}
        </span>
        <Pill tone={status.tone} dot>{status.label}</Pill>
      </div>
      {fix.diagnosis && <p className="text-sm text-ink">{fix.diagnosis}</p>}
      {fix.error && (
        <details className="rounded-xl bg-raised/60 px-3 py-2">
          <summary className="text-xs text-muted">The error</summary>
          <p className="pt-2 font-mono text-xs text-bad">{fix.error}</p>
        </details>
      )}
      {fix.proposedArgs && (
        <section className="grid gap-1.5">
          <h3 className="text-xs font-medium text-muted">Proposed change</h3>
          <KeyValueRows value={fix.proposedArgs} />
        </section>
      )}
      {open && (
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="secondary" size="sm" loading={busy === "reject"} disabled={Boolean(busy)} icon={<Pause className="size-3.5" />} onClick={onReject}>
            Keep paused
          </Button>
          <Button size="sm" loading={busy === "approve"} disabled={Boolean(busy)} icon={<Check className="size-3.5" />} onClick={onApprove}>
            Approve
          </Button>
        </div>
      )}
    </li>
  );
}
