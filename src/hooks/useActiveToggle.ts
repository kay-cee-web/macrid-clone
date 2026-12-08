"use client";

import { useState } from "react";
import { toast } from "sonner";
import { extractApiError } from "@/lib/api/errors";

type ToggleWords = { on: string; off: string; failed: string };

/**
 * An on/off switch per row that moves at once and snaps back if the save
 * fails. The moved value is kept after the save, so a list re-read in the
 * meantime can't flicker it back.
 */
export function useActiveToggle(save: (id: string, on: boolean) => Promise<unknown>, words: ToggleWords, onSaved?: () => void) {
  const [overrides, setOverrides] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState("");

  const isOn = (id: string, saved: boolean) => overrides[id] ?? saved;

  async function toggle(id: string, on: boolean) {
    setOverrides((current) => ({ ...current, [id]: on }));
    setBusy(id);
    try {
      await save(id, on);
      console.log(`💾 Switched ${on ? "on" : "off"}`, { id });
      toast.success(on ? words.on : words.off);
      onSaved?.();
    } catch (err) {
      setOverrides((current) => {
        const next = { ...current };
        delete next[id];
        return next;
      });
      toast.error(extractApiError(err, words.failed));
    } finally {
      setBusy("");
    }
  }

  return { isOn, toggle, busy };
}
