"use client";

import { useRef, useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { PRIORITIES } from "@/data/inbox";

export type InboxFilters = { mailboxId: string; category: string; priority: string; search: string };

type InboxToolbarProps = {
  filters: InboxFilters;
  onChange: (next: Partial<InboxFilters>) => void;
  /** Shown as a picker only when there's more than one. */
  mailboxes: { id: string; email: string }[];
  /** Every category key any mailbox sorts into, with its label. */
  categories: Map<string, string>;
};

/** Typing pauses this long before the search goes to the server. */
const SEARCH_DELAY_MS = 350;

/** Search, then mailbox, category and priority — all filtered on the server. */
export function InboxToolbar({ filters, onChange, mailboxes, categories }: InboxToolbarProps) {
  const [draft, setDraft] = useState(filters.search);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function search(value: string) {
    setDraft(value);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => onChange({ search: value }), value ? SEARCH_DELAY_MS : 0);
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <label htmlFor="inbox-search" className="sr-only">
        Search your inbox
      </label>
      <Input
        id="inbox-search"
        type="search"
        value={draft}
        onChange={(event) => search(event.target.value)}
        placeholder="Search sender or subject"
        leading={<Search />}
        className="h-10 min-w-0 flex-1 basis-60"
      />
      {mailboxes.length > 1 && (
        <Select aria-label="Mailbox" className="w-56" value={filters.mailboxId} onChange={(e) => onChange({ mailboxId: e.target.value })}>
          <option value="">All mailboxes</option>
          {mailboxes.map((mailbox) => (
            <option key={mailbox.id} value={mailbox.id}>
              {mailbox.email}
            </option>
          ))}
        </Select>
      )}
      <Select aria-label="Category" className="w-40" value={filters.category} onChange={(e) => onChange({ category: e.target.value })}>
        <option value="">All categories</option>
        {[...categories].map(([key, label]) => (
          <option key={key} value={key}>
            {label}
          </option>
        ))}
      </Select>
      <Select aria-label="Priority" className="w-36" value={filters.priority} onChange={(e) => onChange({ priority: e.target.value })}>
        <option value="">Any priority</option>
        {PRIORITIES.map((priority) => (
          <option key={priority.value} value={priority.value}>
            {priority.label}
          </option>
        ))}
      </Select>
    </div>
  );
}
