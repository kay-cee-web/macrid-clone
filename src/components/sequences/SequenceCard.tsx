import Link from "next/link";
import { Pill } from "@/components/ui/Pill";
import { sequenceHref, sequenceStatus } from "@/data/campaigns";
import type { Sequence } from "@/types/sequence";

/** One sequence: status, who it sends as, and how it's going. The name is a stretched link. */
export function SequenceCard({ sequence, senderEmail }: { sequence: Sequence; senderEmail: string }) {
  const status = sequenceStatus(sequence.status);
  const stats = [
    { label: "Enrolled", value: sequence.enrolledCount },
    { label: "On it now", value: sequence.activeCount },
    { label: "Replied", value: sequence.repliedCount },
    { label: "Sent", value: sequence.sentCount },
  ];

  return (
    <li className="relative grid content-start gap-4 rounded-[14px] border border-line bg-surface p-4 transition-colors hover:border-faint">
      <div className="flex items-start gap-3">
        <div className="grid min-w-0 flex-1 gap-0.5">
          <Link
            href={sequenceHref(sequence.id)}
            className="truncate text-sm font-medium text-ink after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:rounded-[14px] focus-visible:after:ring-2 focus-visible:after:ring-accent"
          >
            {sequence.name}
          </Link>
          <span className="truncate text-xs text-muted">
            {sequence.steps.length} {sequence.steps.length === 1 ? "email" : "emails"}
            {senderEmail && ` · from ${senderEmail}`}
          </span>
        </div>
        <Pill tone={status.tone} dot>{status.label}</Pill>
      </div>
      <dl className="grid grid-cols-4 gap-2">
        {stats.map((stat) => (
          <div key={stat.label} className="grid gap-0.5">
            <dt className="text-[11px] text-faint">{stat.label}</dt>
            <dd className="font-mono text-sm tabular-nums text-ink">{stat.value.toLocaleString()}</dd>
          </div>
        ))}
      </dl>
    </li>
  );
}
