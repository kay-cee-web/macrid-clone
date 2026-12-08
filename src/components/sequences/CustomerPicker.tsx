"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Checkbox } from "@/components/ui/Checkbox";
import { Input } from "@/components/ui/Input";
import { Skeleton } from "@/components/ui/Skeleton";
import { useAsync } from "@/hooks/useAsync";
import { fetchLeads } from "@/services/leads";

/** Matches shown at once; searching narrows the rest down. */
const SHOWN = 50;

type CustomerPickerProps = { selected: Set<string>; onToggle: (id: string, on: boolean) => void };

/**
 * Pick customers by hand. `/leads` ignores `search`, so every customer is read
 * once and filtered here, like Records does.
 */
export function CustomerPicker({ selected, onToggle }: CustomerPickerProps) {
  const leads = useAsync(fetchLeads, [], "Could not load your customers");
  const [query, setQuery] = useState("");

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    const rows = (leads.data?.leads ?? []).filter((lead) => lead.email);
    return q ? rows.filter((lead) => `${lead.name} ${lead.email}`.toLowerCase().includes(q)) : rows;
  }, [leads.data, query]);

  if (leads.status === "error") return <p className="text-sm text-bad">{leads.error}</p>;
  if (!leads.data) return <Skeleton className="h-48 rounded-xl" />;

  return (
    <div className="grid gap-3">
      <label htmlFor="pick-customers" className="sr-only">Search customers</label>
      <Input id="pick-customers" type="search" value={query} onChange={(e) => setQuery(e.target.value)}
        placeholder="Search name or email" leading={<Search />} className="h-10" />
      <ul className="grid max-h-72 divide-y divide-line overflow-y-auto rounded-xl border border-line">
        {matches.slice(0, SHOWN).map((lead) => (
          <li key={lead.id} className="px-3 py-2">
            <Checkbox
              id={`pick-${lead.id}`}
              checked={selected.has(lead.id)}
              onChange={(e) => onToggle(lead.id, e.target.checked)}
              label={
                <span className="grid">
                  <span className="text-ink">{lead.name || lead.email}</span>
                  {lead.name && <span className="text-xs text-faint">{lead.email}</span>}
                </span>
              }
            />
          </li>
        ))}
        {!matches.length && <li className="px-3 py-6 text-center text-sm text-muted">No customers match.</li>}
      </ul>
      <span className="text-xs text-faint">
        {selected.size.toLocaleString()} picked{matches.length > SHOWN ? ` · showing ${SHOWN} of ${matches.length.toLocaleString()}, search to narrow` : ""}
      </span>
    </div>
  );
}
