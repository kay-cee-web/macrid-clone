import { CircleAlert, CircleCheck, Info, TriangleAlert, X, type LucideIcon } from "lucide-react";
import { IconButton } from "@/components/ui/IconButton";
import { cn } from "@/lib/cn";
import { timeAgo } from "@/lib/format";
import type { AppNotification, NotificationLevel } from "@/types/notification";

const LEVELS: Record<NotificationLevel, { Icon: LucideIcon; tone: string }> = {
  info: { Icon: Info, tone: "bg-accent-soft text-accent" },
  success: { Icon: CircleCheck, tone: "bg-good-soft text-good" },
  warning: { Icon: TriangleAlert, tone: "bg-warn-soft text-warn" },
  error: { Icon: CircleAlert, tone: "bg-bad-soft text-bad" },
};

type NotificationItemProps = {
  item: AppNotification;
  onOpen: (item: AppNotification) => void;
  /** The page offers ×; the bell's list doesn't. */
  onDelete?: (item: AppNotification) => void;
  deleting?: boolean;
};

/**
 * One notification: level icon, title (bold while unread), body, when, and
 * "×N" for a burst. The title is a stretched button, so the whole row opens it
 * while × stays its own control above it.
 */
export function NotificationItem({ item, onOpen, onDelete, deleting }: NotificationItemProps) {
  const { Icon, tone } = LEVELS[item.level];
  return (
    <li className="relative flex items-start gap-3 px-4 py-3 transition-colors hover:bg-raised/60">
      <span className={cn("mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg [&_svg]:size-4", tone)}>
        <Icon aria-hidden />
      </span>

      <div className="grid min-w-0 flex-1 gap-0.5">
        <button
          type="button"
          onClick={() => onOpen(item)}
          className={cn(
            "text-left text-sm after:absolute after:inset-0 focus-visible:outline-none",
            "focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-accent",
            item.read ? "text-muted" : "font-semibold text-ink",
          )}
        >
          <span className="line-clamp-2">{item.title}</span>
        </button>
        {item.body && <p className="truncate text-xs text-muted">{item.body}</p>}
        <span className="font-mono text-xs text-faint tabular-nums">
          {timeAgo(item.createdAt)}
          {item.count > 1 && ` · ×${item.count.toLocaleString()}`}
        </span>
      </div>

      {!item.read && <span role="img" aria-label="Unread" className="mt-2 size-2 shrink-0 rounded-full bg-accent" />}
      {onDelete && (
        <IconButton
          label="Delete notification"
          size="sm"
          disabled={deleting}
          onClick={() => onDelete(item)}
          className="relative z-10 -mr-1"
        >
          <X />
        </IconButton>
      )}
    </li>
  );
}
