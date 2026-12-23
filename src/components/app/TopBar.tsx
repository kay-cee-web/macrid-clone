"use client";

import { usePathname } from "next/navigation";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { isAgentWorkspace } from "@/lib/ui/nav";

/**
 * The desktop strip above every page, with the bell at its top right — in the
 * same spot and style as Home's. It steps aside on Home, whose hero draws the
 * bell beside the token balance, and inside an open agent, whose header row
 * carries it. Phones have the bell in the top bar instead.
 */
export function TopBar() {
  const pathname = usePathname();
  if (pathname === "/" || isAgentWorkspace(pathname)) return null;

  return (
    <div className="hidden min-h-14 items-center justify-end px-6 pt-4 lg:col-start-2 lg:row-start-1 lg:flex">
      <NotificationBell floating />
    </div>
  );
}
