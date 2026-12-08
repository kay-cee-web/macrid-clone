"use client";

import { useState } from "react";
import { toast } from "sonner";
import { extractApiError } from "@/lib/api/errors";
import { defaultSender } from "@/lib/campaigns/sender";
import {
  blankStep,
  draftFrom,
  draftProblems,
  isChanged,
  sequenceInput,
  type FormStep,
  type SequenceDraft,
} from "@/lib/campaigns/sequenceForm";
import { saveSequence, setSequenceActive } from "@/services/sequences";
import type { CampaignSender } from "@/types/campaigns";
import type { Sequence } from "@/types/sequence";

/**
 * The sequence builder: edits stay local until Save. Switching on saves first
 * when there are changes, so what goes live is what's on screen. A refusal
 * (a [placeholder] left in with approval off) is shown in the backend's words.
 */
export function useSequenceForm(sequence: Sequence | null, senders: CampaignSender[] | null, onSaved: (saved: Sequence) => void) {
  const [draft, setDraft] = useState<SequenceDraft>(() => draftFrom(sequence));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState<"" | "save" | "toggle">("");
  const sender = draft.sender ?? defaultSender(senders ?? []);
  const changed = isChanged(sequence, draft, sender);

  const set = <K extends keyof SequenceDraft>(key: K, value: SequenceDraft[K]) => {
    setDraft((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: "" }));
  };

  const setStep = (index: number, changes: Partial<FormStep>) => {
    setDraft((current) => ({ ...current, steps: current.steps.map((step, i) => (i === index ? { ...step, ...changes } : step)) }));
    setErrors((current) => ({ ...current, [`step-${index}-subject`]: "", [`step-${index}-body`]: "" }));
  };

  const addStep = () => setDraft((current) => ({ ...current, steps: [...current.steps, blankStep()] }));
  const removeStep = (index: number) =>
    setDraft((current) => ({ ...current, steps: current.steps.filter((_, i) => i !== index) }));

  const fail = (err: unknown, fallback: string) => {
    const message = extractApiError(err, fallback);
    console.error(`❌ ${fallback}`, err);
    setProblem(message);
    toast.error(message);
  };

  async function save(): Promise<Sequence | null> {
    const problems = draftProblems(draft);
    if (Object.keys(problems).length) {
      setErrors(problems);
      toast.error("Fill in the highlighted fields first.");
      return null;
    }
    setBusy("save");
    setProblem("");
    try {
      const saved = await saveSequence(sequence?.id ?? null, sequenceInput(draft, sender));
      console.log("💾 Sequence saved", { id: saved.id, steps: saved.steps.length });
      setDraft(draftFrom(saved));
      onSaved(saved);
      toast.success("Saved.");
      return saved;
    } catch (err) {
      fail(err, "Could not save the sequence");
      return null;
    } finally {
      setBusy("");
    }
  }

  async function toggle(on: boolean) {
    const target = changed || !sequence ? await save() : sequence;
    if (!target?.id) return;
    setBusy("toggle");
    setProblem("");
    try {
      const result = await setSequenceActive(target.id, on);
      console.log(`✅ Sequence ${on ? "on" : "paused"}`, { id: target.id });
      onSaved(result.sequence.id ? result.sequence : { ...target, status: on ? "active" : "paused" });
      toast.success(result.message);
    } catch (err) {
      fail(err, on ? "Could not switch the sequence on" : "Could not pause the sequence");
    } finally {
      setBusy("");
    }
  }

  return { draft, sender, errors, problem, busy, changed, set, setStep, addStep, removeStep, save, toggle };
}

export type SequenceForm = ReturnType<typeof useSequenceForm>;
