"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { RefreshCw, Settings2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { buttonStyles } from "@/components/ui/button-styles";
import { FilterChips } from "@/components/ui/FilterChips";
import { Pagination } from "@/components/ui/Pagination";
import { INBOX_SETUP_HREF, INBOX_TABS, type InboxTab } from "@/data/inbox";
import { useAsync } from "@/hooks/useAsync";
import { cn } from "@/lib/cn";
import { categoryLabels } from "@/lib/inbox/assistant";
import { fetchInbox } from "@/services/inbox";
import { fetchInboxAssistant } from "@/services/inboxAssistant";
import { InboxList } from "./InboxList";
import { InboxSetupNotice } from "./InboxSetupNotice";
import { InboxStatsCard } from "./InboxStatsCard";
import { InboxToolbar, type InboxFilters } from "./InboxToolbar";

const PER_PAGE = 20;
const NO_FILTERS: InboxFilters = { mailboxId: "", category: "", priority: "", search: "" };

/**
 * Autopilot → Inbox (handoff 2026-12-07): what the inbox assistant sorted, with
 * the week's numbers on top. Tabs, filters and paging all go to the server.
 */
export function InboxView() {
  const [tab, setTab] = useState<InboxTab>("waiting");
  const [filters, setFilters] = useState<InboxFilters>(NO_FILTERS);
  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);

  const assistant = useAsync(fetchInboxAssistant, [], "Could not load the inbox assistant");
  const mailboxes = useMemo(() => assistant.data?.mailboxes ?? [], [assistant.data]);
  const categories = useMemo(() => categoryLabels(mailboxes), [mailboxes]);

  const query = INBOX_TABS.find((t) => t.value === tab)?.query ?? {};
  const list = useAsync(
    () => fetchInbox({ ...query, ...filters, page, perPage: PER_PAGE }),
    // `query` follows from `tab`, so the tab stands in for it here.
    [tab, filters, page, refreshKey],
    "Could not load your inbox",
  );

  const changeFilters = (next: Partial<InboxFilters>) => {
    setFilters((current) => ({ ...current, ...next }));
    setPage(1);
  };
  const refresh = () => {
    setRefreshKey((n) => n + 1);
    assistant.reload();
  };
  const filtered = Object.values(filters).some(Boolean);

  return (
    <div className="mx-auto grid w-full max-w-400 content-start gap-6 px-4 pb-16 pt-8 sm:px-6 xl:px-10">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-sans text-2xl font-normal tracking-normal text-ink">Inbox</h1>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={refresh}
            disabled={list.refreshing}
            icon={<RefreshCw className={cn("size-3.5", list.refreshing && "animate-spin")} />}
          >
            Refresh
          </Button>
          <Link href={INBOX_SETUP_HREF} className={buttonStyles({ variant: "secondary", size: "sm", className: "gap-1.5" })}>
            Assistant settings
            <Settings2 className="size-4" aria-hidden />
          </Link>
        </div>
      </header>

      {assistant.data && <InboxSetupNotice mailboxes={mailboxes} />}
      <InboxStatsCard refreshKey={refreshKey} />

      <div className="grid gap-3">
        <FilterChips
          label="Show"
          value={tab}
          items={INBOX_TABS}
          onChange={(next) => {
            setTab(next);
            setPage(1);
          }}
        />
        <InboxToolbar filters={filters} onChange={changeFilters} mailboxes={mailboxes} categories={categories} />
      </div>

      <InboxList
        status={list.status}
        error={list.error}
        items={list.data?.items ?? []}
        tab={tab}
        filtered={filtered}
        categories={categories}
        onRetry={list.reload}
      />

      <Pagination page={page} pageCount={list.data?.lastPage ?? 1} onPage={setPage} label="Inbox pages" className="justify-self-center" />
    </div>
  );
}
