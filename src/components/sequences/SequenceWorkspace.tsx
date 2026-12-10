"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pause, Play, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { FilterChips } from "@/components/ui/FilterChips";
import { Pill } from "@/components/ui/Pill";
import { SEQUENCES_HREF, sequenceHref, sequenceStatus } from "@/data/campaigns";
import { useAsync } from "@/hooks/useAsync";
import { useSequenceForm } from "@/hooks/useSequenceForm";
import { extractApiError } from "@/lib/api/errors";
import { fetchCampaignSenders } from "@/services/campaignSenders";
import { deleteSequence } from "@/services/sequences";
import type { Sequence } from "@/types/sequence";
import { PeoplePanel } from "./PeoplePanel";
import { SequenceSteps } from "./SequenceSteps";

const TABS = [
  { value: "steps", label: "Steps" },
  { value: "people", label: "People" },
];

/**
 * One sequence (or a new one): its header with Save and Switch on / Pause,
 * then Steps and — once saved — People.
 */
export function SequenceWorkspace({ initial }: { initial: Sequence | null }) {
  const router = useRouter();
  const [sequence, setSequence] = useState(initial);
  const [tab, setTab] = useState("steps");
  const [removing, setRemoving] = useState(false);
  const senders = useAsync(fetchCampaignSenders, [], "Could not load your senders");
  const form = useSequenceForm(sequence, senders.data, (saved) => {
    setSequence(saved);
    // A new sequence gets its own address the moment it exists.
    if (!sequence && saved.id) router.replace(sequenceHref(saved.id));
  });
  const status = sequenceStatus(sequence?.status ?? "draft");
  const live = sequence?.status === "active";

  return (
    <div className="grid gap-6">
      <header className="flex flex-wrap items-center gap-3">
        <div className="grid min-w-0 flex-1 gap-1">
          <h2 className="truncate font-sans text-2xl font-normal tracking-normal text-ink">{form.draft.name || "New sequence"}</h2>
          {sequence && (
            <span className="flex flex-wrap items-center gap-2 font-mono text-xs text-faint">
              <Pill tone={status.tone} dot>{status.label}</Pill>
              {sequence.activeCount.toLocaleString()} on it · {sequence.repliedCount.toLocaleString()} replied · {sequence.sentCount.toLocaleString()} sent
            </span>
          )}
        </div>
        {sequence && (
          <Button variant="ghost" size="sm" iconRight={<Trash2 className="size-3.5" />} onClick={() => setRemoving(true)}>Delete</Button>
        )}
        <Button variant="secondary" size="sm" loading={form.busy === "save"} disabled={Boolean(form.busy) || (Boolean(sequence) && !form.changed)}
          iconRight={<Save className="size-3.5" />} onClick={() => void form.save()}>
          Save
        </Button>
        {sequence && (
          <Button size="sm" loading={form.busy === "toggle"} disabled={Boolean(form.busy)}
            iconRight={live ? <Pause className="size-3.5" /> : <Play className="size-3.5" />} onClick={() => void form.toggle(!live)}>
            {live ? "Pause" : "Switch on"}
          </Button>
        )}
      </header>

      {form.problem && <Alert>{form.problem}</Alert>}
      {sequence && <FilterChips label="Sequence" value={tab} items={TABS} onChange={setTab} />}
      {tab === "people" && sequence ? <PeoplePanel sequenceId={sequence.id} /> : <SequenceSteps form={form} senders={senders.data} />}

      {removing && sequence && (
        <ConfirmModal
          title={`Delete ${sequence.name}?`}
          description="Nobody gets another email from it. What was already sent stays sent."
          confirmLabel="Delete"
          onClose={() => setRemoving(false)}
          onConfirm={async () => {
            try {
              await deleteSequence(sequence.id);
              toast.success("Sequence deleted.");
              router.push(SEQUENCES_HREF);
              return true;
            } catch (err) {
              toast.error(extractApiError(err, "Could not delete the sequence"));
              return false;
            }
          }}
        />
      )}
    </div>
  );
}
