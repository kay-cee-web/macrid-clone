"use client";

import Link from "next/link";
import { ArrowLeft, CircleAlert } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { buttonStyles } from "@/components/ui/button-styles";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { SEQUENCES_HREF } from "@/data/campaigns";
import { useAsync } from "@/hooks/useAsync";
import { fetchSequence } from "@/services/sequences";
import { SequenceWorkspace } from "./SequenceWorkspace";

/** `/customers/sequences/{id}`, or `/new` (id null): loads the sequence, then hands it to the builder. */
export function SequenceDetailView({ id }: { id: string | null }) {
  const sequence = useAsync(() => (id ? fetchSequence(id) : Promise.resolve(null)), [id], "Could not open that sequence");

  return (
    <div className="mx-auto grid w-full max-w-4xl content-start gap-6 px-4 pb-16 pt-6 sm:px-6">
      <Link href={SEQUENCES_HREF} className={buttonStyles({ variant: "ghost", size: "sm", className: "-ml-2 w-fit gap-1.5" })}>
        <ArrowLeft className="size-4" aria-hidden />
        Sequences
      </Link>
      {sequence.status === "error" ? (
        <EmptyState
          tone="bad"
          icon={<CircleAlert />}
          title="Couldn't open that sequence"
          description={sequence.error}
          action={<Button variant="secondary" size="sm" onClick={sequence.reload}>Try again</Button>}
        />
      ) : sequence.status === "loading" ? (
        <div className="grid gap-4">
          <Skeleton className="h-10 w-1/2" />
          <Skeleton className="h-40 rounded-[14px]" />
          <Skeleton className="h-72 rounded-[14px]" />
        </div>
      ) : (
        <SequenceWorkspace key={id ?? "new"} initial={sequence.data} />
      )}
    </div>
  );
}
