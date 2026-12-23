"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Menu as MenuIcon, X } from "lucide-react";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { IconButton } from "@/components/ui/IconButton";
import { Logo } from "@/components/ui/Logo";
import { useSidebarCollapsed } from "@/hooks/useSidebarCollapsed";
import { cn } from "@/lib/cn";
import { AppSidebar } from "./AppSidebar";
import { BottomTabs } from "./BottomTabs";
import { SidebarRail } from "./SidebarRail";
import { TopBar } from "./TopBar";

/**
 * Fixed sidebar on large screens, which folds to an icon rail and back, with
 * the bell's `TopBar` over the page; below that, a slide-in drawer, a top bar
 * with the bell and a bottom tab bar.
 * <main> is the scroll container, so full-height views (the chat) can use h-full.
 */
export function AppShell({ children }: { children: ReactNode }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const sidebar = useSidebarCollapsed();
  const close = () => setDrawerOpen(false);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setDrawerOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  return (
    <div
      className={cn(
        // Two rows on desktop: the bell's bar (empty where a page draws its own) over <main>.
        "flex h-dvh flex-col lg:grid lg:grid-rows-[auto_minmax(0,1fr)]",
        sidebar.collapsed ? "lg:grid-cols-[64px_minmax(0,1fr)]" : "lg:grid-cols-[272px_minmax(0,1fr)]",
      )}
    >
      {/* Translucent, so the page backdrop glows through. */}
      <aside className="hidden h-dvh border-r border-line bg-surface/55 backdrop-blur-xl lg:row-span-2 lg:block">
        {sidebar.collapsed ? <SidebarRail onExpand={sidebar.toggle} /> : <AppSidebar onCollapse={sidebar.toggle} />}
      </aside>

      <header className="flex shrink-0 items-center gap-3 border-b border-line bg-surface/70 px-4 py-2.5 backdrop-blur-xl lg:hidden">
        <IconButton label="Open navigation" onClick={() => setDrawerOpen(true)}>
          <MenuIcon />
        </IconButton>
        <Logo />
        <NotificationBell compact className="ml-auto" />
      </header>

      <TopBar />

      <div
        aria-hidden
        onClick={close}
        className={cn(
          "fixed inset-0 z-40 bg-black/40 transition-opacity lg:hidden",
          drawerOpen ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />
      <aside
        aria-label="Navigation"
        inert={!drawerOpen}
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-[280px] max-w-[85vw] border-r border-line bg-surface shadow-float",
          "transition-transform duration-200 lg:hidden",
          drawerOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <IconButton label="Close navigation" onClick={close} className="absolute right-3 top-4">
          <X />
        </IconButton>
        <AppSidebar onNavigate={close} />
      </aside>

      {/* `relative`: a scroll box clips only what's positioned inside it. Without it, any absolute
          descendant (every `sr-only` label) is placed against the page instead, and on a short
          window it stretches the document, adding a blank band and a second scrollbar. */}
      <main id="app-main" className="relative min-h-0 min-w-0 flex-1 overflow-y-auto lg:col-start-2 lg:row-start-2">
        {children}
      </main>

      <BottomTabs />
    </div>
  );
}
