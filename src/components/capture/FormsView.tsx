"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CircleAlert, ClipboardList, Plus } from "lucide-react";
import { RecordsSection } from "@/components/records/RecordsSection";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { formHref } from "@/data/campaigns";
import { useActiveToggle } from "@/hooks/useActiveToggle";
import { useAsync } from "@/hooks/useAsync";
import { fetchCaptureSources, saveCaptureSource } from "@/services/captureSources";
import { CapturesList } from "./CapturesList";
import { FormSourceCard } from "./FormSourceCard";
import { FormSourceModal } from "./FormSourceModal";

const WORDS = { on: "Taking submissions again.", off: "Paused. New submissions are turned away.", failed: "Could not change the form" };

/**
 * Customers & campaigns → Forms (handoff 2026-12-07): every form that feeds
 * customers in, then what they all captured.
 */
export function FormsView() {
  const router = useRouter();
  const sources = useAsync(fetchCaptureSources, [], "Could not load your forms");
  const [creating, setCreating] = useState(false);
  const active = useActiveToggle((id, on) => saveCaptureSource(id, { is_active: on }), WORDS);
  const rows = sources.data?.sources ?? [];

  return (
    <div className="mx-auto grid w-full max-w-400 content-start gap-10 px-4 pb-16 pt-8 sm:px-6 xl:px-10">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="grid gap-1">
          <h1 className="font-sans text-2xl font-normal tracking-normal text-ink">Forms</h1>
          <p className="text-sm text-muted">Every submission becomes a scored customer with a reply drafted.</p>
        </div>
        <Button icon={<Plus className="size-4" />} disabled={!sources.data} onClick={() => setCreating(true)}>
          New form
        </Button>
      </header>

      {sources.status === "error" && !sources.data ? (
        <EmptyState
          tone="bad"
          icon={<CircleAlert />}
          title="Couldn't load your forms"
          description={sources.error}
          action={<Button variant="secondary" size="sm" onClick={sources.reload}>Try again</Button>}
        />
      ) : !sources.data ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((n) => <Skeleton key={n} className="h-32 rounded-[14px]" />)}
        </div>
      ) : rows.length ? (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {rows.map((source) => (
            <FormSourceCard
              key={source.id}
              source={source}
              active={active.isOn(source.id, source.isActive)}
              busy={active.busy === source.id}
              onToggle={(on) => void active.toggle(source.id, on)}
            />
          ))}
        </ul>
      ) : (
        <EmptyState
          icon={<ClipboardList />}
          title="No forms yet"
          description="Google Forms, Typeform, Tally, Jotform, your website or any webhook."
          action={<Button size="sm" onClick={() => setCreating(true)}>New form</Button>}
        />
      )}

      {rows.length > 0 && (
        <RecordsSection title="Captured">
          <CapturesList sources={rows} />
        </RecordsSection>
      )}

      {creating && sources.data && (
        <FormSourceModal
          source={null}
          kinds={sources.data.kinds}
          onClose={() => setCreating(false)}
          onSaved={(saved) => {
            setCreating(false);
            // Straight on to connecting it; a create that answered without an id just shows in the list.
            if (saved.id) router.push(formHref(saved.id));
            else sources.reload();
          }}
        />
      )}
    </div>
  );
}
