"use client";

import { CopyField } from "@/components/ui/CopyField";
import { Modal } from "@/components/ui/Modal";
import { embedSnippet } from "@/lib/campaigns/newsletter";
import type { Newsletter } from "@/types/newsletter";

/** How people subscribe: the public signup link, and a form to paste into any page. */
export function SignupModal({ newsletter, onClose }: { newsletter: Newsletter; onClose: () => void }) {
  return (
    <Modal open onClose={onClose} size="lg" title={`Signup for ${newsletter.name}`} description="Anyone can subscribe through these; unsubscribing is one click in every email.">
      <div className="grid gap-5">
        <section className="grid gap-2">
          <h3 className="text-sm font-medium text-ink">Signup link</h3>
          <CopyField label="Signup link" value={newsletter.subscribeUrl} />
        </section>
        <section className="grid gap-2">
          <h3 className="text-sm font-medium text-ink">Form for your website</h3>
          <CopyField label="Signup form" value={embedSnippet(newsletter.subscribeUrl)} variant="block" />
        </section>
      </div>
    </Modal>
  );
}
