"use client";

import { useCallback, useState } from "react";
import { toast } from "sonner";
import { useAsync } from "@/hooks/useAsync";
import { extractApiError } from "@/lib/api/errors";
import { applyPatch, mergePatch } from "@/lib/notifications/settings";
import { fetchNotificationSettings, saveNotificationSettings } from "@/services/notifications";
import type { NotificationChannel, SettingsPatch } from "@/types/notification";

type ChannelFlags = Partial<Record<NotificationChannel, boolean>>;

/** `{email: false}`. Cast by hand: a computed key from a union widens to `string`. */
const only = (channel: NotificationChannel, on: boolean) => ({ [channel]: on }) as ChannelFlags;

/**
 * Settings → Notifications. Each switch and box saves on its own, sending only
 * itself, and shows at once; a failed save puts it back and says why. Like the
 * favourite star, success is the control itself, so only failures toast.
 */
export function useNotificationSettings() {
  const loaded = useAsync(fetchNotificationSettings, [], "Could not load your notification settings");
  const [edits, setEdits] = useState<SettingsPatch>({});
  const settings = loaded.data ? applyPatch(loaded.data, edits) : null;

  const save = useCallback(async (patch: SettingsPatch, undo: SettingsPatch) => {
    setEdits((current) => mergePatch(current, patch));
    try {
      await saveNotificationSettings(patch);
    } catch (err) {
      setEdits((current) => mergePatch(current, undo));
      toast.error(extractApiError(err, "Could not save that change"));
    }
  }, []);

  const setChannel = (channel: NotificationChannel, on: boolean) =>
    void save({ channels: only(channel, on) }, { channels: only(channel, !on) });

  const setEvent = (key: string, channel: NotificationChannel, on: boolean) =>
    void save({ events: { [key]: only(channel, on) } }, { events: { [key]: only(channel, !on) } });

  /** Awaited by its row, which shows the error in place; empty means the account email. */
  const setEmailTo = async (value: string) => {
    await saveNotificationSettings({ email_to: value || null });
    setEdits((current) => mergePatch(current, { email_to: value }));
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
