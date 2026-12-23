import type { NotificationSettings, SettingsPatch } from "@/types/notification";

/**
 * Settings changes travel as patches — exactly what `PUT /notifications/settings`
 * takes — so the screen can lay the saves still in flight over the last
 * settings the server returned. A save that fails simply leaves the overlay,
 * which is the rollback.
 */
export function applyPatch(settings: NotificationSettings, patch: SettingsPatch): NotificationSettings {
  return {
    ...settings,
    channels: { ...settings.channels, ...patch.channels },
    emailTo: patch.email_to === undefined ? settings.emailTo : (patch.email_to ?? ""),
    events: settings.events.map((event) => ({ ...event, ...patch.events?.[event.key] })),
  };
}

/**
 * The groups in the order `GET` listed them. A save's answer may not repeat
 * `groups`, in which case its own order is only the events' order, so the
 * loaded order wins and anything new goes after it.
 */
export const keepOrder = (settings: NotificationSettings, loaded: string[] = []): NotificationSettings => ({
  ...settings,
  groups: [...new Set([...loaded, ...settings.groups])],
});
