"use client";

import { useState } from "react";
import { CircleAlert, UserPlus, Users } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { Pill } from "@/components/ui/Pill";
import { Skeleton } from "@/components/ui/Skeleton";
import { enrollmentStatus } from "@/data/campaigns";
import { useAsync } from "@/hooks/useAsync";
import { extractApiError } from "@/lib/api/errors";
import { formatDateTime } from "@/lib/format";
import { fetchEnrollments, stopEnrollment } from "@/services/sequences";
import type { Enrollment } from "@/types/sequence";
import { AddPeopleModal } from "./AddPeopleModal";

/** Statuses after which there's nothing left to stop. */
const DONE = ["stopped", "completed", "unsubscribed", "failed"];

/** Who's on the sequence, which step they're at and what's next; Stop takes one off. */
export function PeoplePanel({ sequenceId }: { sequenceId: string }) {
  const [page, setPage] = useState(1);
  const [adding, setAdding] = useState(false);
  const [stopping, setStopping] = useState<Enrollment | null>(null);
  const people = useAsync(() => fetchEnrollments(sequenceId, { page }), [sequenceId, page], "Could not load the people on this sequence");
  const items = people.data?.items ?? [];

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm text-muted">{people.data ? `${people.data.total.toLocaleString()} people` : ""}</span>
        <Button size="sm" icon={<UserPlus className="size-4" />} onClick={() => setAdding(true)}>Add people</Button>
      </div>

      {people.status === "loading" ? (
        <div className="grid gap-2">{[0, 1, 2].map((n) => <Skeleton key={n} className="h-14 rounded-[14px]" />)}</div>
      ) : people.status === "error" ? (
        <EmptyState tone="bad" icon={<CircleAlert />} title="Couldn't load the people" description={people.error}
          action={<Button variant="secondary" size="sm" onClick={people.reload}>Try again</Button>} />
      ) : items.length ? (
        <ul className="divide-y divide-line overflow-hidden rounded-[14px] border border-line bg-surface">
          {items.map((person) => {
            const status = enrollmentStatus(person.status);
            const next = formatDateTime(person.nextAt);
            return (
              <li key={person.id} className="flex flex-wrap items-center gap-x-4 gap-y-1.5 px-4 py-3">
                <div className="grid min-w-0 flex-1 basis-56 gap-0.5">
                  <span className="truncate text-sm font-medium text-ink">{person.name || person.email}</span>
                  {person.name && <span className="truncate text-xs text-muted">{person.email}</span>}
                </div>
                <span className="font-mono text-xs text-faint">Step {person.step || 1}{next ? ` · next ${next}` : ""}</span>
                {person.replied && <Pill tone="good">Replied</Pill>}
                <Pill tone={status.tone} dot>{status.label}</Pill>
                {!DONE.includes(person.status) && (
                  <Button variant="ghost" size="sm" onClick={() => setStopping(person)}>Stop</Button>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyState icon={<Users />} title="Nobody on it yet"
          action={<Button size="sm" onClick={() => setAdding(true)}>Add people</Button>} />
      )}

      <Pagination page={page} pageCount={people.data?.lastPage ?? 1} onPage={setPage} label="People pages" className="justify-self-center" />

      {adding && <AddPeopleModal sequenceId={sequenceId} onClose={() => setAdding(false)} onAdded={people.reload} />}
      {stopping && (
        <ConfirmModal
          title={`Take ${stopping.name || stopping.email} off?`}
          description="They get no more emails from this sequence."
          confirmLabel="Stop"
          onClose={() => setStopping(null)}
          onConfirm={async () => {
            try {
              await stopEnrollment(stopping.id);
              toast.success("Taken off the sequence.");
              people.reload();
              return true;
            } catch (err) {
              toast.error(extractApiError(err, "Could not take them off the sequence"));
              return false;
            }
          }}
        />
      )}
    </div>
  );
}
