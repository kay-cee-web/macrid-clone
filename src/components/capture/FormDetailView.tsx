"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CircleAlert, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { RecordsSection } from "@/components/records/RecordsSection";
import { Button } from "@/components/ui/Button";
import { buttonStyles } from "@/components/ui/button-styles";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { Switch } from "@/components/ui/Switch";
import { FORMS_HREF, captureKind } from "@/data/campaigns";
import { useActiveToggle } from "@/hooks/useActiveToggle";
import { useAsync } from "@/hooks/useAsync";
import { extractApiError } from "@/lib/api/errors";
import { deleteCaptureSource, fetchCaptureSources, saveCaptureSource } from "@/services/captureSources";
import { CapturesList } from "./CapturesList";
import { FormConnect } from "./FormConnect";
import { FormSourceModal } from "./FormSourceModal";

const WORDS = { on: "Taking submissions again.", off: "Paused. New submissions are turned away.", failed: "Could not change the form" };

/** One form: connect it, test it, and see what it captured. There's no single-form read, so it finds itself in the list. */
export function FormDetailView({ id }: { id: string }) {
  const router = useRouter();
  const sources = useAsync(fetchCaptureSources, [], "Could not load your forms");
  const [editing, setEditing] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const active = useActiveToggle((sourceId, on) => saveCaptureSource(sourceId, { is_active: on }), WORDS);
  const source = sources.data?.sources.find((row) => row.id === id);
  // Inside the Records page, which already pads and centres.
  const container = "grid w-full max-w-5xl content-start gap-8";
  const back = (
    <Link href={FORMS_HREF} className={buttonStyles({ variant: "ghost", size: "sm", className: "-ml-2 w-fit gap-1.5" })}>
      <ArrowLeft className="size-4" aria-hidden />
      Forms
    </Link>
  );

  if (!source) {
    const missing = sources.data && !source;
    return (
      <div className={container}>
        {back}
        {sources.status === "error" || missing ? (
          <EmptyState tone="bad" icon={<CircleAlert />} title={missing ? "That form isn't here" : "Couldn't load the form"}
            description={missing ? "It may have been removed." : sources.error} />
        ) : (
          <Skeleton className="h-48 rounded-[14px]" />
        )}
      </div>
    );
  }

  const { label, Icon } = captureKind(source.kind);
  return (
    <div className={container}>
      {back}
      <header className="flex flex-wrap items-center gap-3">
        <span className="grid size-10 place-items-center rounded-xl bg-raised text-muted ring-1 ring-inset ring-line [&_svg]:size-5">
          <Icon aria-hidden />
        </span>
        <div className="grid min-w-0 flex-1 gap-0.5">
          <h2 className="truncate font-sans text-2xl font-normal tracking-normal text-ink">{source.name}</h2>
          <span className="text-sm text-muted">{label}</span>
        </div>
        <Switch id="form-active" label="Taking submissions" checked={active.isOn(source.id, source.isActive)}
          disabled={active.busy === source.id} onChange={(on) => void active.toggle(source.id, on)} />
        <Button variant="secondary" size="sm" iconRight={<Pencil className="size-3.5" />} onClick={() => setEditing(true)}>Edit</Button>
        <Button variant="ghost" size="sm" iconRight={<Trash2 className="size-3.5" />} onClick={() => setRemoving(true)}>Remove</Button>
      </header>
      {source.lastError && <p className="text-sm text-bad">{source.lastError}</p>}

      <RecordsSection title="Connect">
        <FormConnect sourceId={source.id} onTested={() => setRefreshKey((n) => n + 1)} />
      </RecordsSection>
      <RecordsSection title="Captured">
        <CapturesList sourceId={source.id} refreshKey={refreshKey} />
      </RecordsSection>

      {editing && sources.data && (
        <FormSourceModal source={source} kinds={sources.data.kinds} onClose={() => setEditing(false)}
          onSaved={() => { setEditing(false); sources.reload(); }} />
      )}
      {removing && (
        <ConfirmModal
          title={`Remove ${source.name}?`}
          description="Its link stops working. Customers it already captured stay."
          confirmLabel="Remove"
          onClose={() => setRemoving(false)}
          onConfirm={async () => {
            try {
              toast.success(await deleteCaptureSource(source.id));
              router.push(FORMS_HREF);
              return true;
            } catch (err) {
              toast.error(extractApiError(err, "Could not remove the form"));
              return false;
            }
          }}
        />
      )}
    </div>
  );
}
