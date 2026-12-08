import type { NotificationSettings, SettingsPatch } from "@/types/notification";

/**
 * Settings changes travel as patches — exactly what `PUT /notifications/settings`
 * takes — so the screen can lay its unsaved and just-saved edits over what it
 * loaded, and take one back if the save fails.
 */

/** `b` wins, two levels deep (channels, and each event's channels). */
export function mergePatch(a: SettingsPatch, b: SettingsPatch): SettingsPatch {
  const events = { ...a.events };
  for (const [key, value] of Object.entries(b.events ?? {})) events[key] = { ...events[key], ...value };
  return {
    ...a,
    ...b,
    channels: { ...a.channels, ...b.channels },
    events,
  };
}

export function applyPatch(settings: NotificationSettings, patch: SettingsPatch): NotificationSettings {
  return {
    ...settings,
    channels: { ...settings.channels, ...patch.channels },
    emailTo: patch.email_to === undefined ? settings.emailTo : (patch.email_to ?? ""),
    events: settings.events.map((event) => ({ ...event, ...patch.events?.[event.key] })),
  };
}
