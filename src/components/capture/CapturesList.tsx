"use client";

import { useState } from "react";
import { CircleAlert, Inbox, Search } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { Pagination } from "@/components/ui/Pagination";
import { Select } from "@/components/ui/Select";
import { Skeleton } from "@/components/ui/Skeleton";
import { CAPTURE_STATUSES, SCORES, captureStatus, scoreLabel } from "@/data/campaigns";
import { useAsync } from "@/hooks/useAsync";
import { fetchCaptures } from "@/services/captureSources";
import type { CaptureSource } from "@/types/capture";
import { CaptureRow } from "./CaptureRow";

type CapturesListProps = {
  /** One form's captures; without it, every form's, with a picker. */
  sourceId?: string;
  sources?: CaptureSource[];
  /** Bump to read again (after Send a test). */
  refreshKey?: number;
};

/** What the forms brought in, filtered and paged on the server. */
export function CapturesList({ sourceId, sources = [], refreshKey = 0 }: CapturesListProps) {
  const [filters, setFilters] = useState({ source: sourceId ?? "", score: "", status: "", search: "" });
  const [page, setPage] = useState(1);
  const list = useAsync(
    () => fetchCaptures({ sourceId: filters.source, score: filters.score, status: filters.status, search: filters.search, page }),
    [filters, page, refreshKey],
    "Could not load what your forms captured",
  );
  const change = (next: Partial<typeof filters>) => {
    setFilters((current) => ({ ...current, ...next }));
    setPage(1);
  };
  const names = new Map(sources.map((source) => [source.id, source.name]));
  const items = list.data?.items ?? [];

  return (
    <div className="grid gap-3">
      <form
        className="flex flex-wrap items-center gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          change({ search: String(new FormData(event.currentTarget).get("search") ?? "") });
        }}
      >
        <label htmlFor="captures-search" className="sr-only">Search captured customers</label>
        <Input id="captures-search" name="search" type="search" placeholder="Search name or email, then Enter" leading={<Search />} className="h-10 min-w-0 flex-1 basis-60" />
        {!sourceId && sources.length > 1 && (
          <Select aria-label="Form" className="w-52" value={filters.source} onChange={(e) => change({ source: e.target.value })}>
            <option value="">All forms</option>
            {sources.map((source) => <option key={source.id} value={source.id}>{source.name}</option>)}
          </Select>
        )}
        <Select aria-label="Score" className="w-36" value={filters.score} onChange={(e) => change({ score: e.target.value })}>
          <option value="">Any score</option>
          {SCORES.map((score) => <option key={score} value={score}>{scoreLabel(score).label}</option>)}
        </Select>
        <Select aria-label="Status" className="w-44" value={filters.status} onChange={(e) => change({ status: e.target.value })}>
          <option value="">Any status</option>
          {CAPTURE_STATUSES.map((status) => <option key={status} value={status}>{captureStatus(status).label}</option>)}
        </Select>
      </form>

      {list.status === "loading" ? (
        <div className="grid gap-2">{[0, 1, 2].map((n) => <Skeleton key={n} className="h-14 rounded-[14px]" />)}</div>
      ) : list.status === "error" ? (
        <EmptyState tone="bad" icon={<CircleAlert />} title="Couldn't load captured customers" description={list.error}
          action={<Button variant="secondary" size="sm" onClick={list.reload}>Try again</Button>} />
      ) : items.length ? (
        <ul className="divide-y divide-line overflow-hidden rounded-[14px] border border-line bg-surface">
          {items.map((capture) => (
            <CaptureRow key={capture.id} capture={capture} sourceName={sourceId ? undefined : names.get(capture.sourceId)} />
          ))}
        </ul>
      ) : (
        <EmptyState icon={<Inbox />} title={filters.score || filters.status || filters.search ? "No customers match" : "No customers captured yet"} />
      )}

      <Pagination page={page} pageCount={list.data?.lastPage ?? 1} onPage={setPage} label="Captured pages" className="justify-self-center" />
    </div>
  );
}
