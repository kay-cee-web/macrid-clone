"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { MAX_CATEGORIES } from "@/data/inbox";
import { extractApiError, fieldErrors } from "@/lib/api/errors";
import { formFrom, formProblems, patchFrom, type AssistantForm, type FormCategory } from "@/lib/inbox/assistantForm";
import { fetchInboxAssistant, saveInboxAssistant } from "@/services/inboxAssistant";
import type { AssistantMailbox } from "@/types/inboxAssistant";

/** The saved mailbox; re-read when the `PUT` answered without one. */
async function savedMailbox(id: string, answer: AssistantMailbox): Promise<AssistantMailbox> {
  if (answer.id) return answer;
  const config = await fetchInboxAssistant();
  const found = config.mailboxes.find((mailbox) => mailbox.id === id);
  if (!found) throw new Error("Saved, but the mailbox didn't come back. Reload the page.");
  return found;
}

/**
 * One mailbox's setup form: edits stay local until Save, which sends only what
 * changed. The on/off switch is the exception — it saves the moment it moves.
 */
export function useAssistantForm(mailbox: AssistantMailbox, onSaved: (saved: AssistantMailbox) => void) {
  const [form, setForm] = useState<AssistantForm>(() => formFrom(mailbox));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState<"" | "form" | "enabled">("");

  const patch = useMemo(() => patchFrom(mailbox, form), [mailbox, form]);
  const dirty = Object.keys(patch).length > 0;

  const set = <K extends keyof AssistantForm>(key: K, value: AssistantForm[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: "" }));
  };

  const setCategory = (index: number, changes: Partial<FormCategory>) => {
    setForm((current) => ({
      ...current,
      categories: current.categories.map((category, i) => (i === index ? { ...category, ...changes } : category)),
    }));
    setErrors((current) => ({ ...current, [`category-${index}`]: "" }));
  };

  const addCategory = () => {
    if (form.categories.length >= MAX_CATEGORIES) return;
    const blank: FormCategory = {
      key: `new-${Date.now()}`,
      label: "",
      about: "",
      enabled: true,
      draft: true,
      autoSend: false,
      custom: true,
      isNew: true,
    };
    setForm((current) => ({ ...current, categories: [...current.categories, blank] }));
  };

  const removeCategory = (index: number) => {
    setForm((current) => {
      const category = current.categories[index];
      if (!category?.custom) return current;
      return {
        ...current,
        categories: current.categories.filter((_, i) => i !== index),
        removed: category.isNew ? current.removed : [...current.removed, category.key],
      };
    });
  };

  async function save() {
    const problems = formProblems(form);
    if (Object.keys(problems).length) return setErrors(problems);
    setSaving("form");
    try {
      const saved = await savedMailbox(mailbox.id, await saveInboxAssistant(mailbox.id, patch));
      console.log("💾 Inbox assistant saved", { mailboxId: mailbox.id, fields: Object.keys(patch) });
      setForm(formFrom(saved));
      onSaved(saved);
      toast.success("Saved.");
    } catch (err) {
      console.error("❌ Inbox assistant not saved", err);
      const wire = fieldErrors(err);
      setErrors({ smtpHost: wire.smtp_host ?? "", smtpPort: wire.smtp_port ?? "" });
      toast.error(extractApiError(err, "Could not save the inbox assistant"));
    } finally {
      setSaving("");
    }
  }

  async function setEnabled(enabled: boolean) {
    setSaving("enabled");
    try {
      const saved = await savedMailbox(mailbox.id, await saveInboxAssistant(mailbox.id, { enabled }));
      console.log(`✅ Inbox assistant ${enabled ? "on" : "off"}`, { mailboxId: mailbox.id });
      onSaved(saved);
      toast.success(enabled ? "On. It reads the last 24 hours first, then checks every 2 minutes." : "Off. New mail stays as it is.");
    } catch (err) {
      toast.error(extractApiError(err, enabled ? "Could not switch it on" : "Could not switch it off"));
    } finally {
      setSaving("");
    }
  }

  return {
    form,
    errors,
    dirty,
    saving,
    set,
    setCategory,
    addCategory,
    removeCategory,
    reset: () => {
      setForm(formFrom(mailbox));
      setErrors({});
    },
    save,
    setEnabled,
  };
}
