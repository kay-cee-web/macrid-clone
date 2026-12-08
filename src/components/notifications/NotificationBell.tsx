"use client";

import { Bell } from "lucide-react";
import { FloatingPanel } from "@/components/ui/FloatingPanel";
import { useUnreadNotifications } from "@/hooks/useUnreadNotifications";
import { cn } from "@/lib/cn";
import { NotificationPanel } from "./NotificationPanel";

/**
 * The bell: unread badge, and the latest ten on a click. Every bell shares one
 * count and one poll (`lib/notifications/unread.ts`), so mounting it in the
 * sidebar, the rail and the phone header costs a single request a minute.
 */
export function NotificationBell({ compact = false, className }: { compact?: boolean; className?: string }) {
  const unread = useUnreadNotifications();
  const count = unread ?? 0;

  return (
    <FloatingPanel
      label="Notifications"
      className={className}
      trigger={(props) => (
        <button
          type="button"
          {...props}
          aria-label={count ? `Notifications, ${count} unread` : "Notifications"}
          title="Notifications"
          className={cn(
            "relative inline-grid size-10 shrink-0 place-items-center rounded-xl text-muted transition-colors",
            "hover:bg-raised hover:text-ink [&_svg]:size-4.5",
            // The phone header's controls are the smaller IconButton size.
            compact && "size-8 rounded-lg",
          )}
        >
          <Bell aria-hidden />
          {count > 0 && (
            <span
              aria-hidden
              className="absolute right-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-accent px-1 font-mono text-[0.625rem] font-semibold leading-none text-accent-ink ring-2 ring-surface tabular-nums"
            >
              {count > 9 ? "9+" : count}
            </span>
          )}
        </button>
      )}
    >
      {(close) => <NotificationPanel onClose={close} />}
    </FloatingPanel>
  );
}
