"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pause, Play, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { Pill } from "@/components/ui/Pill";
import { AUTOMATIONS_HREF, automationStatus } from "@/data/autopilot";
import { extractApiError } from "@/lib/api/errors";
import { deleteAutomation, setAutomationActive } from "@/services/autopilot";
import type { Automation } from "@/types/autopilot";

type DetailHeaderProps = { automation: Automation; onChanged: () => void };

/** Name, status, trigger and version, with Pause or Turn on, and Delete. */
export function DetailHeader({ automation, onChanged }: DetailHeaderProps) {
  const router = useRouter();
  const [switching, setSwitching] = useState(false);
  const [removing, setRemoving] = useState(false);
  const status = automationStatus(automation.status);
  const on = automation.status === "active";

  async function toggle() {
    setSwitching(true);
    try {
      toast.success((await setAutomationActive(automation.id, !on)).message);
      console.log(`✅ Automation ${on ? "paused" : "on"}`, { id: automation.id });
      onChanged();
    } catch (err) {
      toast.error(extractApiError(err, on ? "Could not pause it" : "Could not turn it on"));
    } finally {
      setSwitching(false);
    }
  }

  return (
    <header className="flex flex-wrap items-center gap-3">
      <div className="grid min-w-0 flex-1 gap-1">
        <h1 className="truncate font-sans text-2xl font-normal tracking-normal text-ink">{automation.name || "Untitled automation"}</h1>
        <span className="flex flex-wrap items-center gap-2 text-sm text-muted">
          <Pill tone={status.tone} dot>{status.label}</Pill>
          {automation.triggerLabel}
          <span className="font-mono text-xs text-faint">v{automation.version}</span>
        </span>
      </div>
      <Button variant="ghost" size="sm" iconRight={<Trash2 className="size-3.5" />} onClick={() => setRemoving(true)}>Delete</Button>
      <Button size="sm" variant={on ? "secondary" : "primary"} loading={switching} onClick={() => void toggle()}
        iconRight={on ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}>
        {on ? "Pause" : "Turn on"}
      </Button>

      {removing && (
        <ConfirmModal
          title="Delete this automation?"
          description="Its run history is kept."
          confirmLabel="Delete"
          onClose={() => setRemoving(false)}
          onConfirm={async () => {
            try {
              toast.success(await deleteAutomation(automation.id));
              router.push(AUTOMATIONS_HREF);
              return true;
            } catch (err) {
              toast.error(extractApiError(err, "Could not delete the automation"));
              return false;
            }
          }}
        />
      )}
    </header>
  );
}
