"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, CircleAlert, Sparkles, Wrench } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { buttonStyles } from "@/components/ui/button-styles";
import { EmptyState } from "@/components/ui/EmptyState";
import { FilterChips } from "@/components/ui/FilterChips";
import { Pagination } from "@/components/ui/Pagination";
import { Skeleton } from "@/components/ui/Skeleton";
import { AUTOMATION_FILTERS, EXAMPLE_PROMPTS, FIXES_HREF } from "@/data/autopilot";
import { useAsync } from "@/hooks/useAsync";
import { useNavBadges } from "@/hooks/useNavBadges";
import { usePolling } from "@/hooks/usePolling";
import { fetchAutomations } from "@/services/autopilot";
import { AutomationCard } from "./AutomationCard";
import { DescribeBox, builderWithPrompt } from "./DescribeBox";
import { SuggestedStrip } from "./suggestions/SuggestedStrip";

const POLL_MS = 30_000;

/** Autopilot → Automations (handoff 2026-12-07): describe one, take a suggestion, or open what's there. */
export function AutomationsView() {
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const list = useAsync(() => fetchAutomations({ status, page }), [status, page], "Could not load your automations");
  const fixes = useNavBadges().fixes;
  usePolling(list.reload, POLL_MS);
  const items = list.data?.items ?? [];

  return (
    <div className="mx-auto grid w-full max-w-400 content-start gap-8 px-4 pb-16 pt-8 sm:px-6 xl:px-10">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-sans text-2xl font-normal tracking-normal text-ink">Automations</h1>
        {Boolean(fixes) && (
          <Link href={FIXES_HREF} className={buttonStyles({ variant: "secondary", size: "sm", className: "gap-1.5" })}>
            <Wrench className="size-4 text-warn" aria-hidden />
            {fixes} {fixes === 1 ? "fix" : "fixes"} waiting
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        )}
      </header>

      <div className="mx-auto w-full max-w-3xl">
        <DescribeBox />
      </div>
      <SuggestedStrip />

      <section className="grid gap-4">
        <FilterChips label="Show" value={status} items={AUTOMATION_FILTERS} onChange={(next) => { setStatus(next); setPage(1); }} />
        {list.status === "error" && !list.data ? (
          <EmptyState tone="bad" icon={<CircleAlert />} title="Couldn't load your automations" description={list.error}
            action={<Button variant="secondary" size="sm" onClick={list.reload}>Try again</Button>} />
        ) : !list.data ? (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{[0, 1, 2].map((n) => <Skeleton key={n} className="h-32 rounded-[14px]" />)}</div>
        ) : items.length ? (
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((automation) => <AutomationCard key={automation.id} automation={automation} />)}
          </ul>
        ) : status ? (
          <EmptyState icon={<Sparkles />} title="None here" />
        ) : (
          <div className="grid justify-items-center gap-3 rounded-[14px] border border-dashed border-line px-6 py-10">
            <p className="text-sm text-muted">Try one of these:</p>
            {EXAMPLE_PROMPTS.map((prompt) => (
              <Link key={prompt} href={builderWithPrompt(prompt)}
                className="max-w-xl rounded-xl bg-raised/70 px-4 py-2.5 text-center text-sm text-ink transition-colors hover:bg-raised">
                {prompt}
              </Link>
            ))}
          </div>
        )}
        <Pagination page={page} pageCount={list.data?.lastPage ?? 1} onPage={setPage} label="Automation pages" className="justify-self-center" />
      </section>
    </div>
  );
}
