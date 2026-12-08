"use client";

import { useState } from "react";
import { CircleAlert } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { FilterChips } from "@/components/ui/FilterChips";
import { Input } from "@/components/ui/Input";
import { StatGrid, type Stat } from "@/components/ui/StatGrid";
import { useAsync } from "@/hooks/useAsync";
import { PERIODS, changeFrom, rangeFor, type Period } from "@/lib/autopilot/period";
import { fetchValue } from "@/services/automationValue";
import type { ValueReport } from "@/types/automationValue";

/** "US$1,234.50": the handoff's money format, US dollars with two decimals. */
const money = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const usd = { format: (value: number) => `US$${money.format(value)}` };
const hours = new Intl.NumberFormat("en", { maximumFractionDigits: 1 });

function toStats({ current: now, previous: before }: ValueReport): Stat[] {
  return [
    { label: "Hours saved", value: hours.format(now.hoursSaved), change: changeFrom(now.hoursSaved, before.hoursSaved) },
    { label: "Money collected", value: usd.format(now.moneyCollectedUsd), change: changeFrom(now.moneyCollectedUsd, before.moneyCollectedUsd) },
    { label: "Customers followed up", value: now.customersFollowedUp.toLocaleString(), change: changeFrom(now.customersFollowedUp, before.customersFollowedUp) },
    { label: "Runs completed", value: now.runsCompleted.toLocaleString(), change: changeFrom(now.runsCompleted, before.runsCompleted) },
    {
      label: "Problems fixed",
      value: (now.fixesAutomatic + now.fixesApproved).toLocaleString(),
      note: `${now.fixesAutomatic.toLocaleString()} on their own`,
      change: changeFrom(now.fixesAutomatic + now.fixesApproved, before.fixesAutomatic + before.fixesApproved),
    },
  ];
}

/** Autopilot → Value (handoff 2026-12-07): what the automations were worth, against the period before. */
export function ValueView() {
  const [period, setPeriod] = useState<Period>("month");
  const [custom, setCustom] = useState(() => rangeFor("30"));
  const range = period === "custom" ? custom : rangeFor(period);
  const report = useAsync(() => fetchValue(range.from, range.to), [range.from, range.to], "Could not load the value report");

  return (
    <div className="mx-auto grid w-full max-w-400 content-start gap-6 px-4 pb-16 pt-8 sm:px-6 xl:px-10">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-sans text-2xl font-normal tracking-normal text-ink">Value</h1>
        <FilterChips label="Period" value={period} items={PERIODS} onChange={setPeriod} />
      </header>
      {period === "custom" && (
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
          <label htmlFor="value-from" className="sr-only">From</label>
          <Input id="value-from" type="date" value={custom.from} max={custom.to} onChange={(e) => e.target.value && setCustom((c) => ({ ...c, from: e.target.value }))} className="h-9 w-44" />
          to
          <label htmlFor="value-to" className="sr-only">To</label>
          <Input id="value-to" type="date" value={custom.to} min={custom.from} onChange={(e) => e.target.value && setCustom((c) => ({ ...c, to: e.target.value }))} className="h-9 w-44" />
        </div>
      )}

      {report.status === "error" && !report.data ? (
        <EmptyState tone="bad" icon={<CircleAlert />} title="Couldn't load the value report" description={report.error}
          action={<Button variant="secondary" size="sm" onClick={report.reload}>Try again</Button>} />
      ) : (
        <StatGrid
          stats={report.data ? toStats(report.data) : null}
          skeletons={5}
          className="lg:grid-cols-5 [&>div:last-child]:col-span-2 lg:[&>div:last-child]:col-span-1"
        />
      )}
      {report.data && report.data.method.length > 0 && (
        <ul className="grid gap-1 text-xs text-faint">
          {report.data.method.map((line) => <li key={line}>{line}</li>)}
        </ul>
      )}
    </div>
  );
}
