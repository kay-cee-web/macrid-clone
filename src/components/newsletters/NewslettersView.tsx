"use client";

import { useState } from "react";
import { CircleAlert, Newspaper, Plus, Send } from "lucide-react";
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

/** Customers & campaigns → Newsletters & one-sends (handoff 2026-12-07). */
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
    <div className="mx-auto grid w-full max-w-400 content-start gap-10 px-4 pb-16 pt-8 sm:px-6 xl:px-10">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="grid gap-1">
          <h1 className="font-sans text-2xl font-normal tracking-normal text-ink">Newsletters &amp; one-sends</h1>
          <p className="text-sm text-muted">Every email carries an unsubscribe link.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" icon={<Send className="size-4" />} onClick={() => setEditing({ newsletter: null })}>New one-send</Button>
          <Button icon={<Plus className="size-4" />} onClick={() => setForm("new")}>New newsletter</Button>
        </div>
      </header>

      <RecordsSection title="Newsletters">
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

      <RecordsSection title="Sent and scheduled">
        <MailingHistory newsletters={rows} refreshKey={refreshKey}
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
