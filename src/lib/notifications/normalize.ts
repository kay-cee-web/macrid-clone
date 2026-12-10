import { toBool, toText } from "@/lib/api/pick";
import type { EventSetting, NotificationChannel, NotificationSettings } from "@/types/notification";

type Row = Record<string, unknown>;

const CHANNELS: NotificationChannel[] = ["in_app", "email", "chat"];

const asRecord = (value: unknown): Row => (value && typeof value === "object" ? (value as Row) : {});

/**
 * `{settings: {channels, email_to, events: {<event>: {group, label, in_app,
 * email, chat}}}, groups}`. Event labels come from here, never from our copy.
 */
export function toSettings(data: unknown): NotificationSettings {
  const body = asRecord(data);
  const settings = asRecord(body.settings);
  const channelRow = asRecord(settings.channels);
  const channels = Object.fromEntries(CHANNELS.map((c) => [c, toBool(channelRow[c], true)])) as Record<NotificationChannel, boolean>;
  const events: EventSetting[] = Object.entries(asRecord(settings.events)).map(([key, value]) => {
    const row = asRecord(value);
    return {
      key,
      group: toText(row.group) || "other",
      label: toText(row.label) || key.replace(/_/g, " "),
      in_app: toBool(row.in_app, false),
      email: toBool(row.email, false),
      chat: toBool(row.chat, false),
    };
  });
  const listed = Array.isArray(body.groups) ? body.groups.map(toText).filter(Boolean) : [];
  // Any group an event names but the list leaves out still gets a heading.
  const groups = [...new Set([...listed, ...events.map((e) => e.group)])];
  return { channels, emailTo: toText(settings.email_to), events, groups };
}
