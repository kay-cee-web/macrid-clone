"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, CircleAlert, ClipboardList, Plus } from "lucide-react";
import { RecordsSection } from "@/components/records/RecordsSection";
import { Button } from "@/components/ui/Button";
import { buttonStyles } from "@/components/ui/button-styles";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { formHref } from "@/data/campaigns";
import { useActiveToggle } from "@/hooks/useActiveToggle";
import { useAsync } from "@/hooks/useAsync";
import { fetchCaptureSources, saveCaptureSource } from "@/services/captureSources";
import { FormSourceCard } from "./FormSourceCard";
import { FormSourceModal } from "./FormSourceModal";

const WORDS = { on: "Taking submissions again.", off: "Paused. New submissions are turned away.", failed: "Could not change the form" };

/**
 * Records › Customers › Forms (handoff v2): the forms manager — every form that
 * feeds customers in, each opening its connect screen. What they captured is
 * Customers › From forms.
 */
export function FormsView() {
  const router = useRouter();
  const sources = useAsync(fetchCaptureSources, [], "Could not load your forms");
  const [creating, setCreating] = useState(false);
  const active = useActiveToggle((id, on) => saveCaptureSource(id, { is_active: on }), WORDS);
  const rows = sources.data?.sources ?? [];

  return (
    <div className="grid content-start gap-6">
      <Link href="/records/customers" className={buttonStyles({ variant: "ghost", size: "sm", className: "-ml-2 w-fit gap-1.5" })}>
        <ArrowLeft className="size-4" aria-hidden />
        Customers
      </Link>
      <RecordsSection
        title="Forms"
        description="Every submission becomes a scored customer with a reply drafted. Replies wait for your yes in Briefing."
        action={
          <Button icon={<Plus className="size-4" />} disabled={!sources.data} onClick={() => setCreating(true)}>
            New form
          </Button>
        }
      >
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
          <Link href="/records/customers?view=forms" className={buttonStyles({ variant: "ghost", size: "sm", className: "w-fit gap-1.5" })}>
            See who they brought in
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        )}
      </RecordsSection>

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
