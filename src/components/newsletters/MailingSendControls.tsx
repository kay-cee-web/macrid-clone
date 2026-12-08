"use client";

import { useState } from "react";
import { CalendarClock, FlaskConical, Send } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { Input } from "@/components/ui/Input";
import type { MailingDraft } from "@/hooks/useMailingDraft";
import { localToIso } from "@/lib/campaigns/newsletter";
import type { SenderValue } from "@/types/campaigns";

type MailingSendControlsProps = {
  draft: MailingDraft;
  sender: SenderValue;
  /** "subscribers of The Monday Note", "Austin dentists". */
  audience: string;
  onSent: () => void;
};

/** Test it, save it, then send now (after a confirm) or at a set time. */
export function MailingSendControls({ draft, sender, audience, onSent }: MailingSendControlsProps) {
  const [testTo, setTestTo] = useState("");
  const [at, setAt] = useState("");
  const [confirming, setConfirming] = useState(false);
  const busy = Boolean(draft.busy);
  const when = localToIso(at);
  const future = Boolean(when) && new Date(when).getTime() > Date.now();

  return (
    <div className="grid gap-3 border-t border-line pt-4">
      <div className="flex flex-wrap items-center gap-2">
        <label htmlFor="mailing-test-to" className="sr-only">Send a test to</label>
        <Input id="mailing-test-to" type="email" value={testTo} onChange={(e) => setTestTo(e.target.value)}
          placeholder="Test to (your account email if empty)" className="h-9 min-w-0 flex-1 basis-56" />
        <Button variant="secondary" loading={draft.busy === "test"} disabled={busy} icon={<FlaskConical className="size-4" />}
          onClick={() => void draft.test(sender, testTo)}>
          Send test
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <label htmlFor="mailing-at" className="sr-only">Send at</label>
        <Input id="mailing-at" type="datetime-local" value={at} onChange={(e) => setAt(e.target.value)} className="h-9 w-56" />
        <Button variant="secondary" disabled={busy || !future} title={at && !future ? "Pick a time in the future" : undefined}
          icon={<CalendarClock className="size-4" />} onClick={() => void draft.send(sender, when).then((ok) => ok && onSent())}>
          Schedule
        </Button>
        <span className="flex-1" />
        <Button variant="ghost" loading={draft.busy === "save"} disabled={busy} onClick={() => void draft.save(sender)}>Save draft</Button>
        <Button loading={draft.busy === "send"} disabled={busy} iconRight={<Send className="size-4" />} onClick={() => setConfirming(true)}>
          Send now
        </Button>
      </div>

      {confirming && (
        <ConfirmModal
          title="Send it now?"
          description={`It goes to ${audience}. Unsubscribed people are left out.`}
          confirmLabel="Send now"
          tone="primary"
          onClose={() => setConfirming(false)}
          onConfirm={async () => {
            const ok = await draft.send(sender);
            if (ok) onSent();
            return ok;
          }}
        />
      )}
    </div>
  );
}
