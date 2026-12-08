import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";
import { Switch } from "@/components/ui/Switch";
import { authOption } from "@/data/apiConnections";
import { cn } from "@/lib/cn";
import { timeAgo } from "@/lib/format";
import type { ApiConnection } from "@/types/apiConnection";

type ApiConnectionRowProps = {
  connection: ApiConnection;
  /** The switch's state, ahead of the server while a change is saving. */
  active: boolean;
  busy: boolean;
  onToggle: (on: boolean) => void;
  onTest: () => void;
  onEdit: () => void;
  onRemove: () => void;
};

/** One API: a green dot while it works, red with the reason once a call failed. */
export function ApiConnectionRow({ connection, active, busy, onToggle, onTest, onEdit, onRemove }: ApiConnectionRowProps) {
  const failing = Boolean(connection.lastError);
  const used = connection.lastUsedAt ? `used ${timeAgo(connection.lastUsedAt)}` : "not used yet";

  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3 sm:flex-nowrap">
      <span
        role="img"
        aria-label={failing ? "Failing" : "Working"}
        title={failing ? connection.lastError : "Working"}
        className={cn("size-2 shrink-0 rounded-full", failing ? "bg-bad" : "bg-good")}
      />
      <div className="grid min-w-0 flex-1 basis-56 gap-0.5">
        <span className="truncate text-sm font-medium text-ink">{connection.name}</span>
        <span className="truncate font-mono text-xs text-faint">
          {connection.baseUrl} · {authOption(connection.authType).label} · {used}
        </span>
        {failing && <span className="line-clamp-2 text-xs text-bad">{connection.lastError}</span>}
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <Switch
          id={`api-connection-${connection.id}`}
          label={`${connection.name} on`}
          checked={active}
          disabled={busy}
          onChange={onToggle}
          className="mr-2"
        />
        <Button variant="ghost" size="sm" onClick={onTest}>
          Test
        </Button>
        <IconButton label={`Edit ${connection.name}`} onClick={onEdit}>
          <Pencil />
        </IconButton>
        <IconButton label={`Remove ${connection.name}`} onClick={onRemove}>
          <Trash2 />
        </IconButton>
      </div>
    </li>
  );
}
