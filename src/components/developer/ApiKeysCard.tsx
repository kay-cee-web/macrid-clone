"use client";

import { useState } from "react";
import { ExternalLink, KeyRound, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { CopyField } from "@/components/ui/CopyField";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { EmptyState } from "@/components/ui/EmptyState";
import { RowMenu } from "@/components/ui/RowMenu";
import { buttonStyles } from "@/components/ui/button-styles";
import { useAgents } from "@/hooks/useAgents";
import { extractApiError } from "@/lib/api/errors";
import { timeAgo } from "@/lib/format";
import { deleteApiKey } from "@/services/developer";
import type { ApiKey, ApiKeysLoad } from "@/types/developer";
import { ApiKeyCreateModal } from "./ApiKeyCreateModal";
import { ApiKeyEditModal } from "./ApiKeyEditModal";
import { CardHeader } from "./CardHeader";

export function ApiKeysCard({ load, onChanged }: { load: ApiKeysLoad; onChanged: () => void }) {
  const { agents } = useAgents();
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<ApiKey | null>(null);
  const [revoking, setRevoking] = useState<ApiKey | null>(null);

  const keys = load.keys.filter((key) => key.source === "settings");
  const atLimit = load.keys.length >= load.limit;
  const agentName = (id: string) => (id ? agents.find((a) => a.id === id)?.name ?? `Agent #${id}` : "Main agent");

  async function confirmRevoke() {
    if (!revoking) return false;
    try {
      toast.success(await deleteApiKey(revoking.id));
      onChanged();
      return true;
    } catch (err) {
      toast.error(extractApiError(err, "Could not revoke that key"));
      return false;
    }
  }

  const columns: Column<ApiKey>[] = [
    { key: "name", header: "Name", cell: (row) => <span className="font-medium text-ink">{row.name}</span> },
    { key: "key", header: "Key", cell: (row) => <code className="font-mono text-xs text-muted">{row.keyPrefix}</code> },
    { key: "agent", header: "Agent", wide: true, cell: (row) => <span className="text-muted">{agentName(row.agentId)}</span> },
    { key: "last", header: "Last used", wide: true, cell: (row) => <span className="text-muted">{timeAgo(row.lastUsedAt) || "Never"}</span> },
    { key: "calls", header: "Calls", numeric: true, cell: (row) => row.useCount.toLocaleString() },
    { key: "created", header: "Created", wide: true, cell: (row) => <span className="text-muted">{timeAgo(row.createdAt) || "—"}</span> },
    {
      key: "actions",
      header: "Actions",
      hideHeader: true,
      className: "w-12",
      // A portal menu: DataTable's overflow-x-auto wrapper would clip `ui/Menu`'s dropdown.
      cell: (row) => (
        <RowMenu
          label={`Actions for ${row.name}`}
          items={[
            { label: "Edit", icon: <Pencil />, onSelect: () => setEditing(row) },
            { label: "Revoke key", icon: <Trash2 />, tone: "danger", onSelect: () => setRevoking(row) },
          ]}
        />
      ),
    },
  ];

  return (
    <section className="grid gap-4">
      <CardHeader title="API keys" description="Use these to call the Dexisphere API from your own code.">
        <a href={load.docsUrl} target="_blank" rel="noreferrer" className={buttonStyles({ variant: "secondary", size: "sm" })}>
          Read the docs
          <ExternalLink className="size-3.5" />
        </a>
        {/* The tooltip sits on a wrapper: a disabled button gets no hover, so its own title never shows. */}
        <span title={atLimit ? `You have ${load.limit} keys. Revoke one first.` : undefined} className="inline-flex">
          <Button size="sm" icon={<Plus className="size-4" />} disabled={atLimit} onClick={() => setCreating(true)}>
            Create key
          </Button>
        </span>
      </CardHeader>

      {load.apiUrl && <CopyField label="API base" value={load.apiUrl} />}

      {keys.length === 0 ? (
        <EmptyState icon={<KeyRound />} title="No API keys yet" description="Create one to connect Zapier, Make or your own code." />
      ) : (
        <DataTable label="API keys" columns={columns} rows={keys} rowKey={(row) => row.id} />
      )}

      {creating && <ApiKeyCreateModal apiUrl={load.apiUrl} onClose={() => setCreating(false)} onCreated={onChanged} />}
      {editing && <ApiKeyEditModal apiKey={editing} onClose={() => setEditing(null)} onSaved={onChanged} />}
      {revoking && (
        <ConfirmModal
          title={`Revoke ${revoking.name}?`}
          description="Anything using this key stops working immediately. This can't be undone."
          confirmLabel="Revoke key"
          onConfirm={confirmRevoke}
          onClose={() => setRevoking(null)}
        />
      )}
    </section>
  );
}
