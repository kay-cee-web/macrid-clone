import Link from "next/link";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { builderHref } from "@/data/autopilot";
import type { Suggestion } from "@/types/autopilot";

type SuggestionCardProps = {
  suggestion: Suggestion;
  busy: boolean;
  onBuild: () => void;
  onDismiss: () => void;
};

/** "I noticed you do this": what, how often, a few of the requests it saw, and Build it / Not useful. */
export function SuggestionCard({ suggestion, busy, onBuild, onDismiss }: SuggestionCardProps) {
  const open = suggestion.status === "new";

  return (
    <li className="grid content-start gap-3 rounded-[14px] border border-line bg-surface p-4">
      <div className="flex items-start gap-2.5">
        <Sparkles className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
        <div className="grid min-w-0 gap-0.5">
          <span className="text-sm font-medium text-ink">{suggestion.title}</span>
          <span className="font-mono text-xs text-faint">Seen {suggestion.evidenceCount.toLocaleString()} times</span>
        </div>
      </div>
      {suggestion.description && <p className="text-sm text-muted">{suggestion.description}</p>}
      {suggestion.examples.length > 0 && (
        <ul className="grid gap-1 text-xs text-muted">
          {suggestion.examples.map((example) => (
            <li key={example} className="truncate rounded-md bg-raised/60 px-2 py-1">&ldquo;{example}&rdquo;</li>
          ))}
        </ul>
      )}
      {open ? (
        <div className="flex items-center gap-2">
          <Button size="sm" loading={busy} onClick={onBuild}>Build it</Button>
          <Button size="sm" variant="ghost" disabled={busy} onClick={onDismiss}>Not useful</Button>
        </div>
      ) : (
        suggestion.automationId && (
          <Link href={builderHref(suggestion.automationId)} className="text-sm font-medium text-accent hover:underline">
            Open the automation
          </Link>
        )
      )}
    </li>
  );
}
