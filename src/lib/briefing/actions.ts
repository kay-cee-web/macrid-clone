import { pickField, toBool, toText } from "@/lib/api/pick";
import type { BriefingAction, BriefingDraft } from "@/types/briefing";

/**
 * Briefing buttons (handoff v2, 2026-12-09) arrive as data: a path to call or a
 * link to follow. Both are checked here before they reach the API client or the
 * router, because a path the client would treat as absolute ("//host/…",
 * "https://…") sends the user's Bearer token to whatever host it names.
 */
type Row = Record<string, unknown>;

const METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE"];
/** A path under the API base: one leading slash, no scheme, no backslashes. */
const API_PATH = /^\/(?!\/)[^\\\s]*$/;

/** The path to call, or "" when it isn't a plain path under the Dexisphere base. */
export function apiPath(value: unknown): string {
  const path = toText(value).trim();
  return API_PATH.test(path) && !path.includes("://") ? path : "";
}

/**
 * A link to follow inside this app. An absolute app.dexisphere.com URL becomes
 * its path; anything off-site is dropped, so a card can never send someone away.
 */
export function appPath(value: unknown): string {
  const link = toText(value).trim();
  if (!link) return "";
  if (API_PATH.test(link)) return link;
  try {
    const url = new URL(link);
    const own = url.hostname === "app.dexisphere.com" || url.host === globalThis.location?.host;
    return own ? `${url.pathname}${url.search}${url.hash}` : "";
  } catch {
    return "";
  }
}

/** One button, or null when it has nothing safe to do (logged, so a dropped button is traceable). */
export function toAction(raw: unknown): BriefingAction | null {
  const row = (raw && typeof raw === "object" ? raw : {}) as Row;
  const label = toText(row.label);
  const link = appPath(row.link);
  const method = toText(row.method).toUpperCase();
  const path = apiPath(row.path);
  if (!label || (!link && !(path && METHODS.includes(method)))) {
    console.warn("⚠️ Briefing action skipped: no safe link or method + path", row);
    return null;
  }
  return {
    label,
    method: link ? "" : method,
    path: link ? "" : path,
    primary: toBool(row.primary, false),
    sendsDraft: toBool(pickField(row, ["sends_draft", "sendsDraft"]), false),
    asks: toText(row.asks),
    link,
  };
}

export const toActions = (value: unknown): BriefingAction[] =>
  Array.isArray(value) ? value.map(toAction).filter((action): action is BriefingAction => action !== null) : [];

/** `{to, subject, body, has_placeholder}`, or null when the item carries no email. */
export function toDraft(value: unknown): BriefingDraft | null {
  if (!value || typeof value !== "object") return null;
  const row = value as Row;
  return {
    to: toText(row.to),
    subject: toText(row.subject),
    body: typeof row.body === "string" ? row.body : "",
    hasPlaceholder: toBool(pickField(row, ["has_placeholder", "hasPlaceholder"]), false),
  };
}

/** What the call sends: the instruction, the edited email, or nothing. */
export function bodyFor(
  action: BriefingAction,
  text: { subject: string; body: string },
  instruction: string,
): Record<string, string> | undefined {
  if (action.asks === "instruction") return { instruction };
  if (action.sendsDraft) return { subject: text.subject, body: text.body };
  return undefined;
}
