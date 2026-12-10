"use client";

import { useState } from "react";
import { isAxiosError } from "axios";
import { toast } from "sonner";
import { RunReplyModal } from "@/components/schedules/RunReplyModal";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { extractApiError } from "@/lib/api/errors";
import { scheduleKey } from "@/lib/schedules/normalize";
import { deleteSchedule, runSchedule, setScheduleActive } from "@/services/schedules";
import type { Schedule } from "@/types/schedule";

type Override = { status: string; from: string };
type Reply = { name: string; reply: string; agentId: string };

/**
 * On/off, Run now and Delete for schedules, wherever they're listed (Records ›
 * Schedules and the agent's Workflows tab share it, as handoff v2 asks). The
 * switch moves at once and rolls back if the call fails; the moved status holds
 * until the re-read agrees or the server says otherwise. Render `dialogs` once.
 */
export function useScheduleActions(onChanged: () => void) {
  const [running, setRunning] = useState<string | null>(null);
  const [overrides, setOverrides] = useState<Record<string, Override>>({});
  const [deleting, setDeleting] = useState<Schedule | null>(null);
  const [reply, setReply] = useState<Reply | null>(null);

  const statusOf = (row: Schedule) => {
    const moved = overrides[scheduleKey(row)];
    return moved && moved.from === row.status ? moved.status : row.status;
  };

  async function toggle(row: Schedule, on: boolean) {
    const key = scheduleKey(row);
    setOverrides((current) => ({ ...current, [key]: { status: on ? "active" : "paused", from: row.status } }));
    console.log("📡 Schedule", on ? "resume" : "pause", key);
    try {
      toast.success(await setScheduleActive(row, on));
      onChanged();
    } catch (err) {
      setOverrides((current) => {
        const next = { ...current };
        delete next[key];
        return next;
      });
      console.error("❌ Schedule toggle failed:", key, err);
      toast.error(extractApiError(err, on ? "Could not turn it on" : "Could not pause it"));
    }
  }

  async function run(row: Schedule) {
    if (running) return;
    const key = scheduleKey(row);
    setRunning(key);
    const working = toast.loading(`Running ${row.name}… this can take a minute.`);
    console.log("📡 Schedule run:", key);
    try {
      const result = await runSchedule(row);
      console.log("✅ Schedule ran:", key);
      if (result.reply) setReply({ name: row.name, reply: result.reply, agentId: row.agentId });
      else toast.success(result.message);
      onChanged();
    } catch (err) {
      const message = extractApiError(err, "Could not run it");
      // An event flow answers 422 saying when it runs: that's information, not a failure.
      if (isAxiosError(err) && err.response?.status === 422) toast.message(message);
      else {
        console.error("❌ Schedule run failed:", key, err);
        toast.error(message);
      }
    } finally {
      toast.dismiss(working);
      setRunning(null);
    }
  }

  const dialogs = (
    <>
      {deleting && (
        <ConfirmModal
          title={`Delete ${deleting.name}?`}
          description="It stops running and can't be brought back. Ask the agent in chat to set it up again if you need it later."
          confirmLabel="Delete"
          onClose={() => setDeleting(null)}
          onConfirm={async () => {
            try {
              toast.success(await deleteSchedule(deleting));
              onChanged();
              return true;
            } catch (err) {
              toast.error(extractApiError(err, "Could not delete it"));
              return false;
            }
          }}
        />
      )}
      {reply && <RunReplyModal {...reply} onClose={() => setReply(null)} />}
    </>
  );

  return {
    /** The key of the row whose Run now is working. */
    running,
    statusOf,
    toggle: (row: Schedule, on: boolean) => void toggle(row, on),
    run: (row: Schedule) => void run(row),
    remove: (row: Schedule) => setDeleting(row),
    dialogs,
  };
}
