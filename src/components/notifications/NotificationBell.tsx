"use client";

import { Bell } from "lucide-react";
import { FloatingPanel } from "@/components/ui/FloatingPanel";
import { useUnreadNotifications } from "@/hooks/useUnreadNotifications";
import { cn } from "@/lib/cn";
import { NotificationPanel } from "./NotificationPanel";

/** "99+" above 99, as the handoff asks. */
const badgeText = (count: number) => (count > 99 ? "99+" : String(count));

/**
 * The bell (handoff 2026-12-23): a red unread badge, hidden at 0, and the
 * notifications panel on a click. Every bell shares one count and one poll
 * (`lib/notifications/unread.ts`), so mounting it at the top right of every
 * page and in the phone header costs a single request a minute.
 */
export function NotificationBell({
  compact = false, floating = false, className,
}: {
  compact?: boolean;
  /** A round, bordered button that floats over a page's backdrop, like Home's token pill. */
  floating?: boolean;
  className?: string;
}) {
  const count = useUnreadNotifications() ?? 0;

  return (
    <FloatingPanel
      label="Notifications"
      width={400}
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
            floating && "rounded-full border border-line bg-surface/80 shadow-float backdrop-blur hover:bg-surface",
          )}
        >
          <Bell aria-hidden />
          {count > 0 && (
            <span
              aria-hidden
              className={cn(
                "absolute grid h-4 min-w-4 place-items-center rounded-full bg-bad px-1 ring-2 ring-surface",
                "font-mono text-[0.625rem] font-semibold leading-none text-accent-ink tabular-nums",
                compact ? "right-0 top-0" : "right-1 top-1",
              )}
            >
              {badgeText(count)}
            </span>
          )}
        </button>
      )}
    >
      {(close) => <NotificationPanel onClose={close} />}
    </FloatingPanel>
  );
}
