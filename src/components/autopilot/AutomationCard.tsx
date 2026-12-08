import Link from "next/link";
import { Pill } from "@/components/ui/Pill";
import { automationHref, automationStatus, builderHref } from "@/data/autopilot";
import { timeAgo } from "@/lib/format";
import type { Automation } from "@/types/autopilot";

/**
 * One automation: its trigger, how this week went and the last result. A
 * draft opens in the builder, where it's tested and switched on; anything
 * else opens its detail page. The name is a stretched link.
 */
export function AutomationCard({ automation }: { automation: Automation }) {
  const status = automationStatus(automation.status);
  const href = automation.status === "draft" ? builderHref(automation.id) : automationHref(automation.id);
  const week = `${automation.runsThisWeek.toLocaleString()} runs this week`;

  return (
    <li className="relative grid content-start gap-3 rounded-[14px] border border-line bg-surface p-4 transition-colors hover:border-faint">
      <div className="flex items-start gap-3">
        <div className="grid min-w-0 flex-1 gap-0.5">
          <Link
            href={href}
            className="truncate text-sm font-medium text-ink after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:rounded-[14px] focus-visible:after:ring-2 focus-visible:after:ring-accent"
          >
            {automation.name || "Untitled automation"}
          </Link>
          <span className="truncate text-xs text-muted">{automation.triggerLabel}</span>
        </div>
        <Pill tone={status.tone} dot>{status.label}</Pill>
      </div>
      <p className="font-mono text-xs text-faint">
        {week}
        {automation.failedThisWeek > 0 && <span className="text-bad"> · {automation.failedThisWeek.toLocaleString()} failed</span>}
      </p>
      {automation.lastResult && (
        <p className="line-clamp-2 text-xs text-muted">
          {automation.lastResult}
          {automation.lastResultAt && <span className="text-faint"> · {timeAgo(automation.lastResultAt)}</span>}
        </p>
      )}
    </li>
  );
}
