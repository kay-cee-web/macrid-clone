"use client";

import { useState } from "react";
import { CircleAlert, Newspaper, Plus } from "lucide-react";
import { toast } from "sonner";
import { RecordsSection } from "@/components/records/RecordsSection";
import { Button } from "@/components/ui/Button";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { useActiveToggle } from "@/hooks/useActiveToggle";
import { useAsync } from "@/hooks/useAsync";
import { extractApiError } from "@/lib/api/errors";
import { deleteNewsletter, fetchNewsletters, saveNewsletter } from "@/services/newsletters";
import type { Newsletter } from "@/types/newsletter";
import { MailingEditorModal } from "./MailingEditorModal";
import { MailingHistory } from "./MailingHistory";
import { NewsletterCard } from "./NewsletterCard";
import { NewsletterModal } from "./NewsletterModal";
import { SignupModal } from "./SignupModal";

type Editing = { mailingId?: string; newsletter: Newsletter | null };
const WORDS = { on: "Taking signups again.", off: "Signups paused.", failed: "Could not change the newsletter" };

/**
 * Records › Campaigns › Newsletters (handoff v2): the newsletters (subscribers,
 * issues, signup link and embed), then their issues, sent and scheduled.
 * One-sends have a sub-tab of their own (`OneSendsView`).
 */
export function NewslettersView() {
  const newsletters = useAsync(fetchNewsletters, [], "Could not load your newsletters");
  const [editing, setEditing] = useState<Editing | null>(null);
  const [form, setForm] = useState<Newsletter | "new" | null>(null);
  const [signup, setSignup] = useState<Newsletter | null>(null);
  const [removing, setRemoving] = useState<Newsletter | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const active = useActiveToggle((id, on) => saveNewsletter(id, { is_active: on }), WORDS);
  const rows = newsletters.data ?? [];
  const changed = () => {
    setRefreshKey((n) => n + 1);
    newsletters.reload();
  };

  return (
    <div className="grid content-start gap-10">
      <RecordsSection
        title="Newsletters"
        description="People sign up through a link or a form on your site. Every email carries an unsubscribe link."
        action={<Button icon={<Plus className="size-4" />} onClick={() => setForm("new")}>New newsletter</Button>}
      >
        {newsletters.status === "error" ? (
          <EmptyState tone="bad" icon={<CircleAlert />} title="Couldn't load your newsletters" description={newsletters.error}
            action={<Button variant="secondary" size="sm" onClick={newsletters.reload}>Try again</Button>} />
        ) : !newsletters.data ? (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{[0, 1].map((n) => <Skeleton key={n} className="h-36 rounded-[14px]" />)}</div>
        ) : rows.length ? (
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {rows.map((newsletter) => (
              <NewsletterCard key={newsletter.id} newsletter={newsletter} active={active.isOn(newsletter.id, newsletter.isActive)}
                busy={active.busy === newsletter.id} onToggle={(on) => void active.toggle(newsletter.id, on)}
                onWrite={() => setEditing({ newsletter })} onSignup={() => setSignup(newsletter)}
                onEdit={() => setForm(newsletter)} onRemove={() => setRemoving(newsletter)} />
            ))}
          </ul>
        ) : (
          <EmptyState icon={<Newspaper />} title="No newsletters yet" description="People sign up through a link or a form on your site."
            action={<Button size="sm" onClick={() => setForm("new")}>New newsletter</Button>} />
        )}
      </RecordsSection>

      <RecordsSection title="Issues">
        <MailingHistory kind="newsletter" newsletters={rows} refreshKey={refreshKey}
          onEdit={(mailing) => setEditing({ mailingId: mailing.id, newsletter: rows.find((n) => n.id === mailing.newsletterId) ?? null })} />
      </RecordsSection>

      {editing && <MailingEditorModal {...editing} onClose={() => setEditing(null)} onChanged={changed} />}
      {form && <NewsletterModal newsletter={form === "new" ? null : form} onClose={() => setForm(null)} onSaved={newsletters.reload} />}
      {signup && <SignupModal newsletter={signup} onClose={() => setSignup(null)} />}
      {removing && (
        <ConfirmModal
          title={`Remove ${removing.name}?`}
          description="Its signup link stops working. Subscribers stay on their list."
          confirmLabel="Remove"
          onClose={() => setRemoving(null)}
          onConfirm={async () => {
            try {
              toast.success(await deleteNewsletter(removing.id));
              newsletters.reload();
              return true;
            } catch (err) {
              toast.error(extractApiError(err, "Could not remove the newsletter"));
              return false;
            }
          }}
        />
      )}
    </div>
  );
}
