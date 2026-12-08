"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useAsync } from "@/hooks/useAsync";
import { extractApiError, fieldErrors } from "@/lib/api/errors";
import { captureFormFrom, captureInput, captureProblems, type CaptureFormValues } from "@/lib/campaigns/captureForm";
import { defaultSender } from "@/lib/campaigns/sender";
import { fetchCampaignSenders } from "@/services/campaignSenders";
import { saveCaptureSource } from "@/services/captureSources";
import { fetchLists } from "@/services/lists";
import { fetchSequences } from "@/services/sequences";
import type { CaptureSource } from "@/types/capture";
import { FormBasicsFields } from "./FormBasicsFields";
import { FormFollowUpFields } from "./FormFollowUpFields";
import { FormReplyFields } from "./FormReplyFields";

type FormSourceModalProps = {
  /** Null creates a new form. */
  source: CaptureSource | null;
  kinds: string[];
  onClose: () => void;
  onSaved: (source: CaptureSource) => void;
};

/** Create or edit a form: where its customers go, how they're answered, and what follows. */
export function FormSourceModal({ source, kinds, onClose, onSaved }: FormSourceModalProps) {
  const [values, setValues] = useState<CaptureFormValues>(() => captureFormFrom(source, kinds[0]));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [problem, setProblem] = useState("");
  const [saving, setSaving] = useState(false);

  const lists = useAsync(fetchLists, [], "Could not load your lists");
  const sequences = useAsync(fetchSequences, [], "Could not load your sequences");
  const senders = useAsync(fetchCampaignSenders, [], "Could not load your senders");
  const sender = values.sender ?? defaultSender(senders.data ?? []);

  const set = <K extends keyof CaptureFormValues>(key: K, value: CaptureFormValues[K]) => {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: "" }));
  };

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const problems = captureProblems(values);
    if (Object.keys(problems).length) return setErrors(problems);
    setSaving(true);
    setProblem("");
    try {
      const saved = await saveCaptureSource(source?.id ?? null, captureInput(values, sender));
      console.log(source ? "💾 Form updated" : "✅ Form created", { id: saved.id });
      toast.success(source ? "Form saved." : "Form created. Connect it next.");
      onSaved(saved);
    } catch (err) {
      const message = extractApiError(err, "Could not save the form");
      console.error("❌ Form not saved", err);
      setErrors(fieldErrors(err));
      setProblem(message);
      toast.error(message);
      setSaving(false);
    }
  }

  const loadProblem = lists.error ?? sequences.error ?? senders.error;

  return (
    <Modal open onClose={onClose} size="lg" title={source ? `Edit ${source.name}` : "New form"}>
      <form onSubmit={onSubmit} className="grid gap-5" noValidate>
        {(problem || loadProblem) && <Alert>{problem || loadProblem}</Alert>}
        <FormBasicsFields
          values={values}
          errors={errors}
          kinds={kinds}
          lists={lists.data}
          editing={Boolean(source)}
          set={set}
        />
        <div className="grid gap-4 border-t border-line pt-5">
          <FormReplyFields values={values} sender={sender} senders={senders.data} set={set} />
        </div>
        <div className="grid gap-4 border-t border-line pt-5">
          <FormFollowUpFields values={values} errors={errors} sequences={sequences.data} set={set} />
        </div>
        <div className="flex justify-end gap-2 pt-1">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={saving}>
            {source ? "Save" : "Create form"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
