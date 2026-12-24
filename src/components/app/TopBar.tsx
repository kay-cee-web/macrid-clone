"use client";

import { usePathname } from "next/navigation";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { TokenBalance } from "@/components/workspace/TokenBalance";
import { isAgentWorkspace } from "@/lib/ui/nav";

/**
 * The desktop strip above every page, with the bell and the token balance at
 * its top right — the same pair, spot and style as Home's. It steps aside on
 * Home, whose hero draws them, and inside an open agent, whose header row
 * carries both. Phones have the bell in the top bar instead.
 */
export function TopBar() {
  const pathname = usePathname();
  if (pathname === "/" || isAgentWorkspace(pathname)) return null;

  return (
    <div className="hidden min-h-14 items-center justify-end gap-2 px-6 pt-4 lg:col-start-2 lg:row-start-1 lg:flex">
      <NotificationBell floating />
      <TokenBalance floating />
    </div>
  );
}
