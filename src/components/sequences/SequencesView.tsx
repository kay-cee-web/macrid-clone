"use client";

import { useState } from "react";
import Link from "next/link";
import { CircleAlert, ListOrdered, Plus, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { buttonStyles } from "@/components/ui/button-styles";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { SEQUENCES_HREF } from "@/data/campaigns";
import { useAsync } from "@/hooks/useAsync";
import { findSender, senderValueOf } from "@/lib/campaigns/sender";
import { fetchCampaignSenders } from "@/services/campaignSenders";
import { fetchSequences } from "@/services/sequences";
import { SequenceCard } from "./SequenceCard";
import { WriteSequenceModal } from "./WriteSequenceModal";

const NEW_HREF = `${SEQUENCES_HREF}/new`;

/** Customers & campaigns → Sequences (handoff 2026-12-07): every follow-up sequence, newest first. */
export function SequencesView() {
  const sequences = useAsync(fetchSequences, [], "Could not load your sequences");
  const senders = useAsync(fetchCampaignSenders, [], "Could not load your senders");
  const [writing, setWriting] = useState(false);
  const rows = sequences.data ?? [];
  const senderOf = (value: string) => findSender(senders.data ?? [], value)?.email ?? "";

  return (
    <div className="mx-auto grid w-full max-w-400 content-start gap-8 px-4 pb-16 pt-8 sm:px-6 xl:px-10">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="grid gap-1">
          <h1 className="font-sans text-2xl font-normal tracking-normal text-ink">Sequences</h1>
          <p className="text-sm text-muted">Follow-ups that stop the moment someone replies.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" icon={<Sparkles className="size-4" />} onClick={() => setWriting(true)}>Write it for me</Button>
          <Link href={NEW_HREF} className={buttonStyles({ className: "gap-1.5" })}>
            <Plus className="size-4" aria-hidden />
            New sequence
          </Link>
        </div>
      </header>

      {sequences.status === "error" ? (
        <EmptyState tone="bad" icon={<CircleAlert />} title="Couldn't load your sequences" description={sequences.error}
          action={<Button variant="secondary" size="sm" onClick={sequences.reload}>Try again</Button>} />
      ) : !sequences.data ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{[0, 1, 2].map((n) => <Skeleton key={n} className="h-36 rounded-[14px]" />)}</div>
      ) : rows.length ? (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {rows.map((sequence) => (
            <SequenceCard key={sequence.id} sequence={sequence} senderEmail={senderOf(senderValueOf(sequence))} />
          ))}
        </ul>
      ) : (
        <EmptyState
          icon={<ListOrdered />}
          title="No sequences yet"
          description="Describe the follow-up and it's written for you, or build it step by step."
          action={<Button size="sm" icon={<Sparkles className="size-4" />} onClick={() => setWriting(true)}>Write it for me</Button>}
        />
      )}

      {writing && <WriteSequenceModal onClose={() => setWriting(false)} />}
    </div>
  );
}
