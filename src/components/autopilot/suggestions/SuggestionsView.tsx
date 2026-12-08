"use client";

import { useState } from "react";
import { CircleAlert, Lightbulb, ScanSearch } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { FilterChips } from "@/components/ui/FilterChips";
import { Pagination } from "@/components/ui/Pagination";
import { Skeleton } from "@/components/ui/Skeleton";
import { useAsync } from "@/hooks/useAsync";
import { useSuggestionActions } from "@/hooks/useSuggestionActions";
import { extractApiError } from "@/lib/api/errors";
import { fetchSuggestions, scanSuggestions } from "@/services/automationSuggestions";
import { SuggestionCard } from "./SuggestionCard";

const TABS = [
  { value: "new", label: "New" },
  { value: "accepted", label: "Accepted" },
  { value: "dismissed", label: "Dismissed" },
];

/**
 * Every suggestion (handoff 2026-12-07). They arrive each Monday; Look now
 * reads the last 30 days straight away (10–30 seconds, disabled meanwhile).
 */
export function SuggestionsView() {
  const [status, setStatus] = useState("new");
  const [page, setPage] = useState(1);
  const [scanning, setScanning] = useState(false);
  const list = useAsync(() => fetchSuggestions({ status, page }), [status, page], "Could not load the suggestions");
  const actions = useSuggestionActions(list.reload);
  const items = list.data?.items ?? [];

  async function scan() {
    setScanning(true);
    try {
      const result = await scanSuggestions();
      console.log("🔎 Suggestion scan finished", { found: result.found.length });
      toast.success(result.message);
      setStatus("new");
      setPage(1);
      list.reload();
    } catch (err) {
      toast.error(extractApiError(err, "Could not look for new suggestions"));
    } finally {
      setScanning(false);
    }
  }

  return (
    <div className="mx-auto grid w-full max-w-400 content-start gap-6 px-4 pb-16 pt-8 sm:px-6 xl:px-10">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="grid gap-1">
          <h1 className="font-sans text-2xl font-normal tracking-normal text-ink">Suggestions</h1>
          <p className="text-sm text-muted">Things you keep asking for by hand, ready to automate.</p>
        </div>
        <Button variant="secondary" loading={scanning} icon={<ScanSearch className="size-4" />} onClick={() => void scan()}>
          {scanning ? "Looking… up to 30 seconds" : "Look now"}
        </Button>
      </header>
      <FilterChips label="Show" value={status} items={TABS} onChange={(next) => { setStatus(next); setPage(1); }} />

      {list.status === "error" && !list.data ? (
        <EmptyState tone="bad" icon={<CircleAlert />} title="Couldn't load the suggestions" description={list.error}
          action={<Button variant="secondary" size="sm" onClick={list.reload}>Try again</Button>} />
      ) : !list.data ? (
        <div className="grid gap-3 md:grid-cols-3">{[0, 1, 2].map((n) => <Skeleton key={n} className="h-44 rounded-[14px]" />)}</div>
      ) : items.length ? (
        <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {items.map((suggestion) => (
            <SuggestionCard key={suggestion.id} suggestion={suggestion} busy={actions.busy === suggestion.id}
              onBuild={() => void actions.build(suggestion.id)} onDismiss={() => void actions.dismiss(suggestion.id)} />
          ))}
        </ul>
      ) : (
        <EmptyState icon={<Lightbulb />} title={status === "new" ? "Nothing new" : "None here"}
          description={status === "new" ? "Suggestions come from what you ask your agents to do 3 or more times." : undefined} />
      )}
      <Pagination page={page} pageCount={list.data?.lastPage ?? 1} onPage={setPage} label="Suggestion pages" className="justify-self-center" />
    </div>
  );
}
