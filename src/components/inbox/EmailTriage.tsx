"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Select } from "@/components/ui/Select";
import { PRIORITIES } from "@/data/inbox";
import { extractApiError } from "@/lib/api/errors";
import { updateInboxEmail } from "@/services/inbox";
import type { InboxEmail, InboxItemPatch, InboxPriority } from "@/types/inbox";

type EmailTriageProps = {
  email: InboxEmail;
  /** The categories this email's mailbox sorts into, by key. */
  categories: Map<string, string>;
};

/**
 * Category and priority, corrected in place. Each change saves on its own and
 * snaps back if the save fails; a new category also adds that Gmail label.
 */
export function EmailTriage({ email, categories }: EmailTriageProps) {
  const [values, setValues] = useState({ category: email.category, priority: email.priority });
  const [saving, setSaving] = useState(false);

  async function change(patch: InboxItemPatch) {
    const before = values;
    setValues((current) => ({ ...current, ...patch }));
    setSaving(true);
    try {
      await updateInboxEmail(email.id, patch);
      console.log("💾 Inbox email re-sorted", { emailId: email.id, ...patch });
    } catch (err) {
      setValues(before);
      toast.error(extractApiError(err, "Could not change that email"));
    } finally {
      setSaving(false);
    }
  }

  // An email sorted into a category since removed still shows where it is.
  const options = new Map(categories);
  if (values.category && !options.has(values.category)) options.set(values.category, values.category);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Select
        aria-label="Category"
        className="w-40"
        value={values.category}
        disabled={saving}
        onChange={(e) => void change({ category: e.target.value })}
      >
        {!values.category && <option value="">No category</option>}
        {[...options].map(([key, label]) => (
          <option key={key} value={key}>
            {label}
          </option>
        ))}
      </Select>
      <Select
        aria-label="Priority"
        className="w-36"
        value={values.priority}
        disabled={saving}
        onChange={(e) => void change({ priority: e.target.value as InboxPriority })}
      >
        {!values.priority && <option value="">No priority</option>}
        {PRIORITIES.map((priority) => (
          <option key={priority.value} value={priority.value}>
            {priority.label} priority
          </option>
        ))}
      </Select>
    </div>
  );
}
