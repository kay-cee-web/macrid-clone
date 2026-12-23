"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import { useAsync } from "@/hooks/useAsync";
import { extractApiError, fieldErrors } from "@/lib/api/errors";
import { applyPatch, keepOrder } from "@/lib/notifications/settings";
import { fetchNotificationSettings, saveNotificationSettings } from "@/services/notifications";
import type { NotificationChannel, NotificationSettings, SettingsPatch } from "@/types/notification";

type ChannelFlags = Partial<Record<NotificationChannel, boolean>>;
type Pending = { id: number; patch: SettingsPatch };

/** `{email: false}`. Cast by hand: a computed key from a union widens to `string`. */
const only = (channel: NotificationChannel, on: boolean) => ({ [channel]: on }) as ChannelFlags;

/**
 * Settings → Notifications (handoff 2026-12-23). Each switch and box saves on
 * its own, sending only itself, and shows at once. The PUT answers with the
 * whole settings, which replace the form — but saves can overlap, so:
 *  - what's on screen is the newest answer with every save still in flight laid over it;
 *  - an answer older than one already applied is ignored, so it can't undo a newer change;
 *  - a failed save just leaves the overlay (that's the rollback) and says why.
 * Like the favourite star, success is the control itself, so only failures toast.
 */
export function useNotificationSettings() {
  const loaded = useAsync(fetchNotificationSettings, [], "Could not load your notification settings");
  const [saved, setSaved] = useState<NotificationSettings | null>(null);
  const [pending, setPending] = useState<Pending[]>([]);
  const sent = useRef(0);
  const applied = useRef(0);

  const base = saved ?? loaded.data;
  const settings = base
    ? keepOrder(pending.reduce((shown, entry) => applyPatch(shown, entry.patch), base), loaded.data?.groups)
    : null;

  /** Throws on failure, so each caller decides how to show it. */
  async function save(patch: SettingsPatch) {
    const id = ++sent.current;
    const start = loaded.data;
    setPending((list) => [...list, { id, patch }]);
    try {
      const answer = await saveNotificationSettings(patch);
      if (answer) {
        if (id > applied.current) {
          applied.current = id;
          setSaved(answer);
        }
      } else {
        // Saved, but the answer carried no settings: keep the change on screen ourselves.
        setSaved((was) => {
          const from = was ?? start;
          return from ? applyPatch(from, patch) : was;
        });
      }
    } finally {
      setPending((list) => list.filter((entry) => entry.id !== id));
    }
  }

  const toggle = (patch: SettingsPatch) =>
    void save(patch).catch((err: unknown) => {
      console.error("Could not save notification settings", err);
      toast.error(extractApiError(err, "Could not save that change"));
    });

  const setChannel = (channel: NotificationChannel, on: boolean) => toggle({ channels: only(channel, on) });

  const setEvent = (key: string, channel: NotificationChannel, on: boolean) =>
    toggle({ events: { [key]: only(channel, on) } });

  /**
   * Awaited by its row, which shows the error under the field: a 422's
   * `errors.email_to` word for word. Empty goes back to the account email.
   */
  const setEmailTo = async (value: string) => {
    try {
      await save({ email_to: value || null });
    } catch (err) {
      console.error("Could not save the notification email", err);
      const message = fieldErrors(err).email_to;
      throw message ? new Error(message) : err;
    }
  };

  return {
    settings,
    status: loaded.status,
    error: loaded.error,
    reload: loaded.reload,
    setChannel,
    setEvent,
    setEmailTo,
  };
}
