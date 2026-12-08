"use client";

import { useSyncExternalStore } from "react";
import { getBadges, getServerBadges, subscribeBadges } from "@/lib/ui/navBadges";

/** The sidebar's counts, shared by the sidebar, the drawer and the rail. Null until read. */
export function useNavBadges() {
  return useSyncExternalStore(subscribeBadges, getBadges, getServerBadges);
}
