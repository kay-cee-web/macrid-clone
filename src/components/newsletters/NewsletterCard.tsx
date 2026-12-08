import { Code, PenLine, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";
import { Switch } from "@/components/ui/Switch";
import type { Newsletter } from "@/types/newsletter";

type NewsletterCardProps = {
  newsletter: Newsletter;
  active: boolean;
  busy: boolean;
  onToggle: (on: boolean) => void;
  onWrite: () => void;
  onSignup: () => void;
  onEdit: () => void;
  onRemove: () => void;
};

/** One newsletter: subscribers and issues, whether it takes signups, and what to do next. */
export function NewsletterCard({ newsletter, active, busy, onToggle, onWrite, onSignup, onEdit, onRemove }: NewsletterCardProps) {
  return (
    <li className="grid content-start gap-4 rounded-[14px] border border-line bg-surface p-4">
      <div className="flex items-start gap-3">
        <div className="grid min-w-0 flex-1 gap-0.5">
          <span className="truncate text-sm font-medium text-ink">{newsletter.name}</span>
          <span className="font-mono text-xs text-faint">
            {newsletter.subscribers.toLocaleString()} subscribers · {newsletter.issues.toLocaleString()} {newsletter.issues === 1 ? "issue" : "issues"}
          </span>
        </div>
        <Switch id={`newsletter-on-${newsletter.id}`} label={`${newsletter.name} taking signups`} checked={active} disabled={busy} onChange={onToggle} />
      </div>
      {newsletter.about && <p className="line-clamp-2 text-xs text-muted">{newsletter.about}</p>}
      <div className="flex flex-wrap items-center gap-1">
        <Button size="sm" icon={<PenLine className="size-3.5" />} onClick={onWrite}>New issue</Button>
        <Button size="sm" variant="ghost" icon={<Code className="size-3.5" />} onClick={onSignup}>Signup</Button>
        <span className="flex-1" />
        <IconButton label={`Edit ${newsletter.name}`} size="sm" onClick={onEdit}><Pencil /></IconButton>
        <IconButton label={`Remove ${newsletter.name}`} size="sm" onClick={onRemove}><Trash2 /></IconButton>
      </div>
    </li>
  );
}
