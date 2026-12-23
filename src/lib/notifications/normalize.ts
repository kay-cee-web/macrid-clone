import { pickList, toBool, toNumber, toText, toUtcIso } from "@/lib/api/pick";
import type {
  AppNotification, EventSetting, NotificationChannel, NotificationLevel, NotificationPage, NotificationSettings,
} from "@/types/notification";

type Row = Record<string, unknown>;

const LEVELS: NotificationLevel[] = ["info", "success", "warning", "error"];
const CHANNELS: NotificationChannel[] = ["in_app", "email", "chat"];

const asRecord = (value: unknown): Row => (value && typeof value === "object" ? (value as Row) : {});

/**
 * Handoff 2026-12-23: `{id, event, level, title, body, link, data, channels,
 * count, read, read_at, created_at, updated_at}`. The title is the server's
 * own ("12 customers were added"), so it's shown as written.
 */
export function toNotification(row: Row): AppNotification {
  const level = toText(row.level) as NotificationLevel;
  const createdAt = toUtcIso(row.created_at);
  return {
    id: toText(row.id),
    event: toText(row.event),
    level: LEVELS.includes(level) ? level : "info",
    title: toText(row.title) || "Notification",
    body: toText(row.body),
    link: toText(row.link),
    count: Math.max(1, toNumber(row.count)),
    read: toBool(row.read, false),
    createdAt,
    updatedAt: toUtcIso(row.updated_at) || createdAt,
  };
}

/** `{notifications, unread, page, last_page, total}`, not a Laravel paginator. */
export function toNotificationPage(data: unknown): NotificationPage {
  const body = asRecord(data);
  const page = Math.max(1, toNumber(body.page));
  return {
    items: pickList<Row>(data, "notifications").map(toNotification),
    unread: toNumber(body.unread),
    page,
    lastPage: Math.max(page, toNumber(body.last_page)),
    total: toNumber(body.total),
  };
}

/** The `unread` every bell route answers with, so the badge never has to ask again. */
export const unreadOf = (data: unknown) => Math.max(0, toNumber(asRecord(data).unread));

/** True when an answer carries a settings block worth replacing the form with. */
export const hasSettings = (data: unknown) => Object.keys(asRecord(asRecord(data).settings)).length > 0;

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
