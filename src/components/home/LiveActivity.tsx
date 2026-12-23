"use client";

import Link from "next/link";
import { Pause, Play } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";
import { Skeleton } from "@/components/ui/Skeleton";
import { useLiveActivity } from "@/hooks/useLiveActivity";
import { cn } from "@/lib/cn";
import { formatDateTime, timeAgo } from "@/lib/format";
import { LEVEL_LOOK } from "@/lib/notifications/levels";
import { notificationTarget } from "@/lib/notifications/links";
import type { AppNotification } from "@/types/notification";
import { HomePanel } from "./HomePanel";

/** The title, as a link when the notification has somewhere safe to go (same rules as the bell). */
function Title({ item }: { item: AppNotification }) {
  const target = notificationTarget(item.link);
  const className = "line-clamp-2 text-sm leading-snug text-ink";
  if (target?.kind === "app") return <Link href={target.path} className={cn(className, "hover:underline")}>{item.title}</Link>;
  if (target?.kind === "web") {
    return <a href={target.url} target="_blank" rel="noopener noreferrer" className={cn(className, "hover:underline")}>{item.title}</a>;
  }
  return <p className={className}>{item.title}</p>;
}

function ActivityRow({ item }: { item: AppNotification }) {
  const { Icon, tone } = LEVEL_LOOK[item.level];
  const when = item.updatedAt || item.createdAt;
  return (
    <li className="flex animate-fade-in gap-3 py-3 first:pt-0">
      <span aria-hidden className={cn("mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg [&_svg]:size-4", tone)}>
        {Icon ? <Icon /> : <span className="size-2 rounded-full bg-current" />}
      </span>
      <div className="grid min-w-0 gap-0.5">
        <Title item={item} />
        <time dateTime={when} title={formatDateTime(when)} className="text-xs text-muted">
          {timeAgo(when)}
          {item.count > 1 && <span className="font-mono"> · ×{item.count.toLocaleString()}</span>}
        </time>
      </div>
    </li>
  );
}

/** Live or paused, with the dot that pulses only while live. */
function LiveState({ paused, onToggle }: { paused: boolean; onToggle: () => void }) {
  return (
    <>
      <span
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
          paused ? "border-line text-muted" : "border-good/30 text-good",
        )}
      >
        <span className={cn("size-1.5 rounded-full bg-current", !paused && "animate-pulse")} />
        {paused ? "Paused" : "Live"}
      </span>
      <IconButton label={paused ? "Resume the feed" : "Pause the feed"} onClick={onToggle} className="ml-auto rounded-lg border border-line">
        {paused ? <Play /> : <Pause />}
      </IconButton>
    </>
  );
}

/** "Live activity": what just happened across the workspace, newest first, kept fresh while it's open. */
export function LiveActivity() {
  const feed = useLiveActivity();

  return (
    <HomePanel
      title="Live activity"
      aside={<LiveState paused={feed.paused} onToggle={feed.togglePaused} />}
      description="What your agents just did, newest first."
    >
      {feed.status === "error" && !feed.data ? (
        <div className="grid justify-items-start gap-3">
          <Alert>{feed.error}</Alert>
          <Button variant="secondary" size="sm" onClick={feed.reload}>
            Try again
          </Button>
        </div>
      ) : !feed.data ? (
        <div className="grid gap-4">
          {[0, 1, 2, 3].map((n) => (
            <Skeleton key={n} className="h-10 w-full" />
          ))}
        </div>
      ) : feed.data.length ? (
        <ul className="max-h-[22rem] divide-y divide-line overflow-y-auto pr-1">
          {feed.data.map((item) => (
            <ActivityRow key={`${item.id}-${item.updatedAt}`} item={item} />
          ))}
        </ul>
      ) : (
        <p className="py-10 text-center text-sm text-muted">Nothing yet. What your agents do shows up here.</p>
      )}
    </HomePanel>
  );
}
