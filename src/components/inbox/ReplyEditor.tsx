"use client";

import { useState } from "react";
import { Send } from "lucide-react";
import { toast } from "sonner";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Pill } from "@/components/ui/Pill";
import { Textarea } from "@/components/ui/Textarea";
import { TextField } from "@/components/ui/TextField";
import { extractApiError } from "@/lib/api/errors";
import { placeholdersIn } from "@/lib/inbox/text";
import { dismissInboxEmail, sendInboxReply } from "@/services/inbox";
import type { InboxEmail } from "@/types/inbox";
import { RewriteForm } from "./RewriteForm";

type ReplyEditorProps = {
  email: InboxEmail;
  /** Sent or dismissed: the email has left the queue. */
  onDone: () => void;
  onRewritten: () => void;
};

/**
 * The assistant's draft, editable before it goes. Mount it with a key built
 * from the draft, so a rewrite replaces the fields instead of being ignored.
 */
export function ReplyEditor({ email, onDone, onRewritten }: ReplyEditorProps) {
  const [subject, setSubject] = useState(email.draftSubject || (email.subject ? `Re: ${email.subject}` : ""));
  const [body, setBody] = useState(email.draftBody);
  const [busy, setBusy] = useState<"" | "send" | "dismiss" | "rewrite">("");
  const [error, setError] = useState("");
  const placeholders = placeholdersIn(subject, body);

  async function send() {
    setBusy("send");
    setError("");
    try {
      toast.success(await sendInboxReply(email.id, { subject: subject.trim(), body }));
      console.log("✅ Inbox reply sent", { emailId: email.id });
      onDone();
    } catch (err) {
      // A [placeholder] left in, or the mailbox's SMTP server said no: the backend's words.
      const message = extractApiError(err, "Could not send the reply");
      console.error("❌ Inbox reply not sent", err);
      setError(message);
      toast.error(message);
      setBusy("");
    }
  }

  async function dismiss() {
    setBusy("dismiss");
    try {
      toast.success(await dismissInboxEmail(email.id));
      onDone();
    } catch (err) {
      toast.error(extractApiError(err, "Could not update that email"));
      setBusy("");
    }
  }

  return (
    <section aria-label="Reply" className="grid gap-4 rounded-[14px] border border-line bg-surface p-4 sm:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-sm font-medium text-ink">Reply{email.replyTo && <span className="font-normal text-muted"> to {email.replyTo}</span>}</h2>
        {email.draftSaved && <span className="text-xs text-faint">Also in your Drafts folder</span>}
      </div>

      <TextField id="reply-subject" label="Subject" value={subject} onChange={(e) => setSubject(e.target.value)} disabled={Boolean(busy)} />
      <Field id="reply-body" label="Message">
        <Textarea
          id="reply-body"
          rows={12}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          disabled={Boolean(busy)}
          placeholder="Write your reply, or ask for one below."
          className={placeholders.length ? "border-warn" : undefined}
        />
      </Field>
      {placeholders.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-warn">Fill in before sending</span>
          {placeholders.map((placeholder) => (
            <Pill key={placeholder} tone="warn">
              {placeholder}
            </Pill>
          ))}
        </div>
      )}

      <RewriteForm
        emailId={email.id}
        hasDraft={Boolean(email.draftBody)}
        disabled={busy === "send" || busy === "dismiss"}
        onBusy={(on) => setBusy(on ? "rewrite" : "")}
        onRewritten={onRewritten}
      />

      {error && <Alert>{error}</Alert>}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4">
        <Button variant="ghost" loading={busy === "dismiss"} disabled={Boolean(busy)} onClick={() => void dismiss()}>
          No reply needed
        </Button>
        <Button
          loading={busy === "send"}
          disabled={Boolean(busy) || !body.trim()}
          iconRight={<Send className="size-4" />}
          onClick={() => void send()}
        >
          Send
        </Button>
      </div>
    </section>
  );
}
