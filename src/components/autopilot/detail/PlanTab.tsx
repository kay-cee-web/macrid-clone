import { CopyField } from "@/components/ui/CopyField";
import { formatDateTime } from "@/lib/format";
import type { Automation, AutomationVersion } from "@/types/autopilot";

/** The plan in plain words, what it was built from, and — for a webhook — the URL that starts it. */
export function PlanTab({ automation }: { automation: Automation }) {
  return (
    <div className="grid gap-5 rounded-[14px] border border-line bg-surface p-4 sm:p-5">
      {automation.summary.length > 0 && (
        <ul className="grid list-disc gap-1 pl-5 text-sm text-ink marker:text-faint">
          {automation.summary.map((line) => <li key={line}>{line}</li>)}
        </ul>
      )}
      {automation.sourcePrompt && (
        <section className="grid gap-1">
          <h3 className="text-xs font-medium text-muted">Built from</h3>
          <p className="whitespace-pre-wrap text-sm text-ink">&ldquo;{automation.sourcePrompt}&rdquo;</p>
        </section>
      )}
      {automation.webhookUrl && (
        <section className="grid gap-1.5">
          <h3 className="text-xs font-medium text-muted">Send a POST with JSON to this URL to start it</h3>
          <CopyField label="Webhook URL" value={automation.webhookUrl} />
        </section>
      )}
    </div>
  );
}

/** Each version and what changed, newest first (from the automation's own read). */
export function VersionsTab({ versions }: { versions: AutomationVersion[] }) {
  if (!versions.length) return <p className="text-sm text-muted">No versions yet.</p>;
  return (
    <ol className="divide-y divide-line overflow-hidden rounded-[14px] border border-line bg-surface">
      {versions.map((version) => (
        <li key={version.version} className="flex flex-wrap items-baseline gap-x-4 gap-y-1 px-4 py-3">
          <span className="font-mono text-xs text-ink">v{version.version}</span>
          <span className="min-w-0 flex-1 basis-64 text-sm text-ink">{version.changeNote || "No note"}</span>
          <span className="font-mono text-xs text-faint">{formatDateTime(version.createdAt)}</span>
        </li>
      ))}
    </ol>
  );
}
