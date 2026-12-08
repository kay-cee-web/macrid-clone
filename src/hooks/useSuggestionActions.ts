"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { builderHref } from "@/data/autopilot";
import { extractApiError } from "@/lib/api/errors";
import { acceptSuggestion, dismissSuggestion } from "@/services/automationSuggestions";

/**
 * Build it → a draft automation, opened in the builder to test and switch on.
 * Not useful → dismissed, and the list reads again.
 */
export function useSuggestionActions(onChanged: () => void) {
  const router = useRouter();
  const [busy, setBusy] = useState("");

  async function build(id: string) {
    setBusy(id);
    try {
      const { automation } = await acceptSuggestion(id);
      console.log("✅ Suggestion accepted", { id, automationId: automation?.id });
      if (automation?.id) {
        router.push(builderHref(automation.id));
        return;
      }
      toast.success("Built. It's in your automations as a draft.");
      onChanged();
    } catch (err) {
      toast.error(extractApiError(err, "Could not build it"));
    } finally {
      setBusy("");
    }
  }

  async function dismiss(id: string) {
    setBusy(id);
    try {
      await dismissSuggestion(id);
      onChanged();
    } catch (err) {
      toast.error(extractApiError(err, "Could not dismiss it"));
    } finally {
      setBusy("");
    }
  }

  return { busy, build, dismiss };
}
