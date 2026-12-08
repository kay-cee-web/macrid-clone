"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { isActivePath } from "@/lib/ui/nav";

type NavLinkProps = {
  href: string;
  children: ReactNode;
  icon?: ReactNode;
  /** Match nested routes too (e.g. /agents/12/workflows under /agents/12). */
  matchPrefix?: boolean;
  onNavigate?: () => void;
  /** A waiting count; nothing shows at 0 or before it's known. */
  badge?: number | null;
  className?: string;
};

export function NavLink({ href, children, icon, matchPrefix, onNavigate, badge, className }: NavLinkProps) {
  const pathname = usePathname();
  const active = isActivePath(pathname, href, matchPrefix);

  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex min-w-0 items-center gap-3 rounded-xl px-3 py-2 text-base text-ink transition-colors [&_svg]:size-4.5",
        active ? "bg-raised font-medium" : "hover:bg-raised/70",
        className,
      )}
    >
      {icon && <span className="flex shrink-0 text-current">{icon}</span>}
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {Boolean(badge) && (
        <span className="rounded-full bg-accent-soft px-1.5 py-0.5 font-mono text-[11px] leading-none text-accent">
          {(badge ?? 0) > 99 ? "99+" : badge}
          <span className="sr-only"> waiting</span>
        </span>
      )}
    </Link>
  );
}
