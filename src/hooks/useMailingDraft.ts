"use client";

import { useState } from "react";
import { toast } from "sonner";
import { extractApiError } from "@/lib/api/errors";
import { senderIds, senderValueOf } from "@/lib/campaigns/sender";
import { draftMailing, saveMailing, sendMailing, testMailing } from "@/services/mailings";
import type { SenderValue } from "@/types/campaigns";
import type { Mailing, MailingInput, Newsletter } from "@/types/newsletter";

type Busy = "" | "save" | "test" | "send" | "write";

/**
 * An issue or one-send being written. Test, Send and Schedule save first, so
 * what goes out is what's on screen. An issue sends as its newsletter's
 * sender; a one-send picks its own and a list.
 */
export function useMailingDraft(mailing: Mailing | null, newsletter: Newsletter | null, onChanged: () => void) {
  const [subject, setSubject] = useState(mailing?.subject ?? "");
  const [body, setBody] = useState(mailing?.body ?? "");
  const [listId, setListId] = useState(mailing?.listId ?? "");
  const [sender, setSender] = useState<SenderValue | null>(mailing ? senderValueOf(mailing) || null : null);
  const [id, setId] = useState(mailing?.id ?? "");
  const [savedKey, setSavedKey] = useState(mailing ? JSON.stringify([mailing.subject, mailing.body, mailing.listId, sender]) : "");
  const [busy, setBusy] = useState<Busy>("");
  const [problem, setProblem] = useState("");
  const key = JSON.stringify([subject, body, listId, sender]);

  const fail = (err: unknown, fallback: string) => {
    const message = extractApiError(err, fallback);
    console.error(`❌ ${fallback}`, err);
    setProblem(message);
    toast.error(message);
  };

  /** The saved mailing's id, saving first when there's anything new. Null when it can't be saved yet. */
  async function ensureSaved(fallbackSender: SenderValue): Promise<string | null> {
    const missing = !subject.trim() || !body.trim() ? "Add a subject and a message first." : !newsletter && !listId ? "Pick the list it goes to." : "";
    if (missing) {
      setProblem(missing);
      return null;
    }
    if (id && key === savedKey) return id;
    const input: MailingInput = newsletter
      ? { newsletter_id: Number(newsletter.id), subject: subject.trim(), body }
      : { list_id: Number(listId), subject: subject.trim(), body, ...senderIds(sender ?? fallbackSender) };
    const saved = await saveMailing(id || null, input);
    console.log("💾 Mailing saved", { id: saved.id || id });
    setId(saved.id || id);
    setSavedKey(key);
    onChanged();
    return saved.id || id;
  }

  /** Runs one action with the draft saved first; the busy flag and the error line are handled here. */
  async function run(kind: Busy, fallbackSender: SenderValue, action: (mailingId: string) => Promise<string | void>, failure: string) {
    setBusy(kind);
    setProblem("");
    try {
      const mailingId = await ensureSaved(fallbackSender);
      if (!mailingId) return false;
      const message = await action(mailingId);
      if (message) toast.success(message);
      return true;
    } catch (err) {
      fail(err, failure);
      return false;
    } finally {
      setBusy("");
    }
  }

  const save = (fallback: SenderValue) => run("save", fallback, async () => "Draft saved.", "Could not save the email");
  const test = (fallback: SenderValue, email: string) =>
    run("test", fallback, (mailingId) => testMailing(mailingId, email.trim() || undefined), "Could not send the test");
  const send = async (fallback: SenderValue, at?: string) => {
    const sent = await run("send", fallback, (mailingId) => sendMailing(mailingId, at), at ? "Could not schedule the email" : "Could not send the email");
    if (sent) onChanged();
    return sent;
  };

  /** Slow and paid: fills the subject and message, saving nothing. */
  async function write(topic: string) {
    setBusy("write");
    setProblem("");
    try {
      const draft = await draftMailing(topic, newsletter?.id);
      console.log("✅ Mailing drafted", { topic });
      if (draft.subject) setSubject(draft.subject);
      if (draft.body) setBody(draft.body);
    } catch (err) {
      fail(err, "Could not write the email");
    } finally {
      setBusy("");
    }
  }

  return { subject, setSubject, body, setBody, listId, setListId, sender, setSender, busy, problem, save, test, send, write };
}

export type MailingDraft = ReturnType<typeof useMailingDraft>;
