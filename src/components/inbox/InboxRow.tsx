import Link from "next/link";
import { Pill } from "@/components/ui/Pill";
import { inboxHref, inboxStatus, priorityOf } from "@/data/inbox";
import { cn } from "@/lib/cn";
import { timeAgo } from "@/lib/format";
import type { InboxItem } from "@/types/inbox";

/**
 * One sorted email: sender, subject and the assistant's summary, then its
 * category, priority and status. The subject is a stretched link, so the whole
 * row opens the email.
 */
export function InboxRow({ item, categoryLabel }: { item: InboxItem; categoryLabel: string }) {
  const status = inboxStatus(item.status);
  const priority = priorityOf(item.priority);

  return (
    <li className="relative grid gap-x-6 gap-y-1.5 px-4 py-3 transition-colors hover:bg-raised/60 md:grid-cols-[minmax(0,13rem)_minmax(0,1fr)_auto] md:items-center">
      <div className="grid min-w-0 gap-0.5">
        <span className="truncate text-sm font-medium text-ink">{item.fromName || item.fromEmail || "Unknown sender"}</span>
        {item.fromName && item.fromEmail && <span className="truncate text-xs text-faint">{item.fromEmail}</span>}
      </div>

      <div className="grid min-w-0 gap-0.5">
        <Link
          href={inboxHref(item.id)}
          className={cn(
            "truncate text-sm text-ink after:absolute after:inset-0 focus-visible:outline-none",
            "focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-accent",
          )}
        >
          {item.subject || "(no subject)"}
        </Link>
        {(item.summary || item.preview) && <p className="truncate text-xs text-muted">{item.summary || item.preview}</p>}
      </div>

      <div className="flex flex-wrap items-center gap-1.5 md:justify-end">
        {categoryLabel && <Pill>{categoryLabel}</Pill>}
        {priority && <Pill tone={priority.tone}>{priority.label}</Pill>}
        <Pill tone={status.tone} dot>
          {status.label}
        </Pill>
        <span className="ml-1 font-mono text-xs tabular-nums text-faint">{timeAgo(item.receivedAt)}</span>
      </div>
    </li>
  );
}
