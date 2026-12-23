import { appPath } from "@/lib/briefing/actions";

/** Where opening a notification goes: a screen in this app, or a page in a new tab. */
export type NotificationTarget = { kind: "app"; path: string } | { kind: "web"; url: string };

/** One leading slash, never followed by another slash or a backslash. */
const IN_APP = /^\/(?![/\\])/;

/**
 * The server decides where a notification opens (its `link`), so the bell
 * follows it rather than mapping events to screens. It is still data, so only
 * two shapes are ever followed: a plain `/…` path in this app (an absolute
 * link to this app's own host becomes its path, via `appPath`) and an
 * `http(s):` URL, which opens in a new tab. Anything else — `javascript:`,
 * `//host`, a bare word — is dropped with a warning, so a bad link is traceable.
 */
export function notificationTarget(link: string): NotificationTarget | null {
  if (!link) return null;
  const path = appPath(link);
  // An own-host URL like "https://app…//evil.com" has a "//" path, which the router would treat as another host.
  if (IN_APP.test(path)) return { kind: "app", path };
  try {
    const url = new URL(link);
    if (url.protocol === "https:" || url.protocol === "http:") return { kind: "web", url: url.href };
  } catch {
    // Not a URL at all; reported below.
  }
  console.warn("⚠️ Notification link skipped: not an app path or a web address", link);
  return null;
}
