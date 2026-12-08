import { onAuthEvent } from "@/lib/auth/events";
import { fetchPendingFixes } from "@/services/automationFixes";
import { fetchInboxStats } from "@/services/inbox";
import { fetchReplies } from "@/services/replies";

/**
 * The sidebar's counts (handoff 2026-12-07): fixes waiting (`pending` from
 * /automation-fixes), inbox waiting (`stats.waiting` from /inbox/stats) and
 * replies waiting (`waiting` from /replies). The handoff names its pollers and
 * these aren't among them, so nothing here runs on a timer: the counts are
 * read when a sidebar mounts, when the tab comes back into view (at most every
 * 30 seconds), and when a page that changes one calls `refreshNavBadges`.
 */
export type BadgeKey = "fixes" | "inbox" | "replies";
export type Badges = Record<BadgeKey, number | null>;

const EMPTY: Badges = { fixes: null, inbox: null, replies: null };
const MIN_GAP_MS = 30_000;

const READERS: Record<BadgeKey, () => Promise<number>> = {
  fixes: fetchPendingFixes,
  inbox: async () => (await fetchInboxStats(7)).waiting,
  replies: async () => (await fetchReplies({ status: "pending", perPage: 1 })).waiting,
};

let badges: Badges = EMPTY;
let lastRead = 0;
const listeners = new Set<() => void>();

export const getBadges = () => badges;
export const getServerBadges = () => EMPTY;

/** Reads every count again; one that fails keeps its last value. `force` skips the 30-second gap. */
export async function refreshNavBadges(force = true) {
  if (!force && Date.now() - lastRead < MIN_GAP_MS) return;
  lastRead = Date.now();
  const keys = Object.keys(READERS) as BadgeKey[];
  const results = await Promise.allSettled(keys.map((key) => READERS[key]()));
  const next = { ...badges };
  results.forEach((result, index) => {
    if (result.status === "fulfilled") next[keys[index]] = result.value;
    else console.error(`Could not read the ${keys[index]} count`, result.reason);
  });
  badges = next;
  listeners.forEach((listener) => listener());
}

const onWake = () => {
  if (document.visibilityState === "visible") void refreshNavBadges(false);
};

export function subscribeBadges(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) {
    void refreshNavBadges(false);
    window.addEventListener("focus", onWake);
    document.addEventListener("visibilitychange", onWake);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      window.removeEventListener("focus", onWake);
      document.removeEventListener("visibilitychange", onWake);
    }
  };
}

onAuthEvent("logout", () => {
  badges = EMPTY;
  lastRead = 0;
  listeners.forEach((listener) => listener());
});
