"use client";

import { useState } from "react";
import { Check, CircleAlert, CircleCheck, Ellipsis, Trash2, TriangleAlert, type LucideIcon } from "lucide-react";
import { IconButton } from "@/components/ui/IconButton";
import { Menu, type MenuItem } from "@/components/ui/Menu";
import { cn } from "@/lib/cn";
import { formatDateTime, timeAgo } from "@/lib/format";
import { menuSide } from "@/lib/notifications/feed";
import type { AppNotification, NotificationLevel } from "@/types/notification";

/** The handoff's icons: success a green check, info a blue dot, warning an amber triangle, error a red circle. */
const LEVELS: Record<NotificationLevel, { Icon: LucideIcon | null; tone: string }> = {
  success: { Icon: CircleCheck, tone: "bg-good-soft text-good" },
  info: { Icon: null, tone: "bg-accent-soft text-accent" },
  warning: { Icon: TriangleAlert, tone: "bg-warn-soft text-warn" },
  error: { Icon: CircleAlert, tone: "bg-bad-soft text-bad" },
};

/** A `ui/Menu` row is 36px tall; its padding and the gap to the trigger add 16. */
const menuHeight = (rows: number) => rows * 36 + 16;

type NotificationItemProps = {
  item: AppNotification;
  /** Deleting: the row fades out before it leaves. */
  leaving: boolean;
  onOpen: (item: AppNotification) => void;
  onRead: (item: AppNotification) => void;
  onDelete: (item: AppNotification) => void;
};

/**
 * One bell entry: level icon, title (bold while unread), body clamped to two
 * lines, when it last moved (`updatedAt`, since a burst moves on as it grows),
 * "×12" for a burst, the unread dot and a (…) menu. The title is a stretched
 * button, so the whole row opens it while the menu stays its own control above.
 */
export function NotificationItem({ item, leaving, onOpen, onRead, onDelete }: NotificationItemProps) {
  const [side, setSide] = useState<"top" | "bottom">("bottom");
  const { Icon, tone } = LEVELS[item.level];
  const menu: MenuItem[] = [
    ...(item.read ? [] : [{ label: "Mark as read", icon: <Check />, onSelect: () => onRead(item) }]),
    { label: "Delete", icon: <Trash2 />, tone: "danger", onSelect: () => onDelete(item) },
  ];

  return (
    <li
      className={cn(
        "relative flex items-start gap-3 px-4 py-3 transition-[opacity,background-color] duration-200 hover:bg-raised/60",
        leaving && "pointer-events-none opacity-0",
      )}
    >
      <span className={cn("mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg [&_svg]:size-4", tone)}>
        {Icon ? <Icon aria-hidden /> : <span aria-hidden className="size-2 rounded-full bg-accent" />}
      </span>

      <div className="grid min-w-0 flex-1 gap-0.5">
        <button
          type="button"
          onClick={() => onOpen(item)}
          className={cn(
            "text-left text-sm text-ink after:absolute after:inset-0 focus-visible:outline-none",
            "focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-accent",
            !item.read && "font-semibold",
          )}
        >
          <span className="line-clamp-2">{item.title}</span>
        </button>
        {item.body && <p className="line-clamp-2 text-xs text-muted">{item.body}</p>}
        <div className="mt-0.5 flex items-center gap-1.5 text-xs text-faint">
          <time dateTime={item.updatedAt} title={formatDateTime(item.updatedAt)}>
            {timeAgo(item.updatedAt)}
          </time>
          {item.count > 1 && (
            <span className="rounded-full bg-raised px-1.5 font-mono text-[0.6875rem] text-muted tabular-nums">
              ×{item.count.toLocaleString()}
            </span>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        {!item.read && <span role="img" aria-label="Unread" className="size-2 rounded-full bg-accent" />}
        {/* The trigger sits above the stretched title (z-10); the open menu, at z-50, sits above every row's trigger. */}
        <Menu
          side={side}
          items={menu}
          trigger={(props) => (
            <IconButton
              {...props}
              label="Notification actions"
              size="sm"
              className="relative z-10"
              onClick={(event) => {
                setSide(menuSide(event.currentTarget, menuHeight(menu.length)));
                props.onClick();
              }}
            >
              <Ellipsis />
            </IconButton>
          )}
        />
      </div>
    </li>
  );
}
