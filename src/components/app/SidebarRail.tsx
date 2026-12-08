"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PanelLeftOpen } from "lucide-react";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { IconButton } from "@/components/ui/IconButton";
import { MAIN_NAV, NAV_GROUPS, SETTINGS_NAV, type NavItem } from "@/data/nav";
import { useNavBadges } from "@/hooks/useNavBadges";
import { cn } from "@/lib/cn";
import { isActivePath } from "@/lib/ui/nav";

function RailLink({ item, active, count }: { item: NavItem; active: boolean; count?: number | null }) {
  const { href, label, Icon } = item;
  return (
    <Link
      href={href}
      aria-label={label}
      title={label}
      aria-current={active ? "page" : undefined}
      className={cn(
        "relative grid size-10 place-items-center rounded-xl text-ink transition-colors [&_svg]:size-4.5",
        active ? "bg-raised" : "text-muted hover:bg-raised/70 hover:text-ink",
      )}
    >
      <Icon />
      {Boolean(count) && <span role="img" aria-label={`${count} waiting`} className="absolute right-1.5 top-1.5 size-2 rounded-full bg-accent" />}
    </Link>
  );
}

/** The collapsed sidebar: the open button, then each section as an icon. */
export function SidebarRail({ onExpand }: { onExpand: () => void }) {
  const pathname = usePathname();
  const badges = useNavBadges();
  return (
    <div className="flex h-full flex-col items-center gap-5 py-4">
      <div className="grid gap-1">
        <IconButton label="Open sidebar" onClick={onExpand} className="size-10 rounded-xl">
          <PanelLeftOpen />
        </IconButton>
        <NotificationBell />
      </div>
      <nav aria-label="Agents" className="grid gap-1">
        {MAIN_NAV.map((item) => (
          <RailLink key={item.href} item={item} active={isActivePath(pathname, item.href, item.matchPrefix)} />
        ))}
      </nav>
      {NAV_GROUPS.map((group) => (
        <nav key={group.label} aria-label={group.label} className="grid gap-1 border-t border-line pt-4">
          {group.items.map((item) => (
            <RailLink key={item.href} item={item} active={isActivePath(pathname, item.href, item.matchPrefix)}
              count={item.badge && badges[item.badge]} />
          ))}
        </nav>
      ))}
      <div className="mt-auto">
        <RailLink item={SETTINGS_NAV} active={isActivePath(pathname, SETTINGS_NAV.href, SETTINGS_NAV.matchPrefix)} />
      </div>
    </div>
  );
}
