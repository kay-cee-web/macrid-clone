"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { extractApiError } from "@/lib/api/errors";
import { bodyFor } from "@/lib/briefing/actions";
import { runBriefingAction } from "@/services/briefing";
import { updateReply } from "@/services/replies";
import type { BriefingAction } from "@/types/briefing";

export type DraftText = { subject: string; body: string };

type RunInput = {
  action: BriefingAction;
  /** The item's kind and ref: an edited `reply_approval` is saved by ref first. */
  kind: string;
  ref: string;
  text?: DraftText;
  edited?: boolean;
  instruction?: string;
};

/**
 * Runs a Briefing button the way handoff v2 lays out (2026-12-09): a link
 * navigates; an edited `reply_approval` is saved with `PUT /replies/{ref}`
 * first; everything else is `method` + `path` with the body `bodyFor` builds.
 * The answer's `message` is toasted (with "Open agent" when it names one) and
 * `onDone` reloads the briefing with `?refresh=1`. A failure — a 422 for a
 * placeholder left in, a send that failed — keeps the card and comes back as
 * the message to show on it. Nothing is ever retried: Rewrite and Automate it
 * are slow and paid.
 */
export function useBriefingAction(onDone: () => void) {
  const router = useRouter();
  /** The label of the button whose call is in flight. */
  const [running, setRunning] = useState<string | null>(null);

  async function run({ action, kind, ref, text, edited, instruction }: RunInput): Promise<string | null> {
    if (action.link) {
      router.push(action.link);
      return null;
    }
    if (running) return null;
    setRunning(action.label);
    console.log("📡 Briefing action:", action.label, action.method, action.path);
    try {
      if (kind === "reply_approval" && edited && text) {
        await updateReply(ref, text);
        console.log("💾 Edited reply saved before the action:", ref);
      }
      const result = await runBriefingAction(action, bodyFor(action, text ?? { subject: "", body: "" }, instruction ?? ""));
      console.log("✅ Briefing action done:", action.label, result);
      const open = result.agentId
        ? { action: { label: "Open agent", onClick: () => router.push(`/agents/${encodeURIComponent(result.agentId)}`) } }
        : undefined;
      toast.success(result.message, open);
      onDone();
      return null;
    } catch (err) {
      const message = extractApiError(err, `Could not ${action.label.toLowerCase()}`);
      console.error("❌ Briefing action failed:", action.label, action.path, err);
      toast.error(message);
      return message;
    } finally {
      setRunning(null);
    }
  }

  return { running, run };
}
