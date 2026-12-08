import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { Switch } from "@/components/ui/Switch";
import { captureKind, formHref } from "@/data/campaigns";
import { timeAgo } from "@/lib/format";
import type { CaptureSource } from "@/types/capture";

type FormSourceCardProps = {
  source: CaptureSource;
  /** The switch's state, ahead of the server while a change saves. */
  active: boolean;
  busy: boolean;
  onToggle: (on: boolean) => void;
};

/**
 * One form: what it is, how much it has brought in, and whether it's taking
 * submissions. The name is a stretched link; the switch and the Sheet link sit
 * above it.
 */
export function FormSourceCard({ source, active, busy, onToggle }: FormSourceCardProps) {
  const { label, Icon } = captureKind(source.kind);
  const captured = source.capturedCount
    ? `${source.capturedCount.toLocaleString()} captured${source.lastCapturedAt ? ` · last ${timeAgo(source.lastCapturedAt)}` : ""}`
    : "Nothing captured yet";

  return (
    <li className="relative grid content-start gap-3 rounded-[14px] border border-line bg-surface p-4 transition-colors hover:border-faint">
      <div className="flex items-start gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-raised text-muted ring-1 ring-inset ring-line [&_svg]:size-4">
          <Icon aria-hidden />
        </span>
        <div className="grid min-w-0 flex-1 gap-0.5">
          <Link
            href={formHref(source.id)}
            className="truncate text-sm font-medium text-ink after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:rounded-[14px] focus-visible:after:ring-2 focus-visible:after:ring-accent"
          >
            {source.name}
          </Link>
          <span className="text-xs text-muted">{label}</span>
        </div>
        <Switch
          id={`form-active-${source.id}`}
          label={`${source.name} taking submissions`}
          checked={active}
          disabled={busy}
          onChange={onToggle}
          className="relative z-10"
        />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs text-faint">{captured}</span>
        {source.sheetUrl && (
          <a
            href={source.sheetUrl}
            target="_blank"
            rel="noreferrer"
            className="relative z-10 inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
          >
            Sheet
            <ExternalLink className="size-3" aria-hidden />
          </a>
        )}
      </div>
      {source.lastError && <p className="text-xs text-bad">{source.lastError}</p>}
    </li>
  );
}
