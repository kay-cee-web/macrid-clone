"use client";

import { useSyncExternalStore } from "react";
import { getServerUnread, getUnread, subscribeUnread } from "@/lib/notifications/unread";

/** Unread notifications on the account, or null before the first answer. Subscribing starts the poll. */
export function useUnreadNotifications() {
  return useSyncExternalStore(subscribeUnread, getUnread, getServerUnread);
}
