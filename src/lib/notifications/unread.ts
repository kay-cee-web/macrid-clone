import { onAuthEvent } from "@/lib/auth/events";
import { fetchUnreadCount } from "@/services/notifications";

/**
 * The bell's unread count, shared by every bell on the page (the shell mounts
 * one for desktop and one for phones at once). Polling runs while at least one
 * is subscribed: on load, every 60 seconds with the tab visible, and again when
 * the tab comes back into focus (handoff 2026-12-23). Every other bell call
 * answers with `unread` too, and hands it to `setUnread`. Null until the first answer.
 */
const POLL_MS = 60_000;
/** A focus and a visibility change usually arrive together; one request covers both. */
const MIN_GAP_MS = 5_000;

let unread: number | null = null;
let lastAsked = 0;
let timer: ReturnType<typeof setInterval> | null = null;
const listeners = new Set<() => void>();

const emit = () => listeners.forEach((listener) => listener());

export const getUnread = () => unread;
export const getServerUnread = () => null;

/** Takes a count a call already returned, so nothing has to ask again. */
export function setUnread(next: number) {
  const value = Math.max(0, next);
  if (value === unread) return;
  unread = value;
  emit();
}

/** Asks the server. `force` skips the 5 s gap, for when a write just went stale (a 404 on a gone row). */
export async function refreshUnread(force = false) {
  if (!force && Date.now() - lastAsked < MIN_GAP_MS) return;
  lastAsked = Date.now();
  try {
    setUnread(await fetchUnreadCount());
  } catch (err) {
    // A missed poll keeps the last count; the next one tries again. A dead
    // session is the API client's to handle (401 → login), not the bell's.
    console.error("Could not refresh the unread notification count", err);
  }
}

const onWake = () => {
  if (document.visibilityState === "visible") void refreshUnread();
};

function start() {
  void refreshUnread();
  timer = setInterval(onWake, POLL_MS);
  window.addEventListener("focus", onWake);
  document.addEventListener("visibilitychange", onWake);
}

function stop() {
  if (timer) clearInterval(timer);
  timer = null;
  window.removeEventListener("focus", onWake);
  document.removeEventListener("visibilitychange", onWake);
}

export function subscribeUnread(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) start();
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) stop();
  };
}

// The next account must never see this one's count.
onAuthEvent("logout", () => {
  unread = null;
  lastAsked = 0;
  emit();
});
