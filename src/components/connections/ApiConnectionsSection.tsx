"use client";

import { useState } from "react";
import { Plug, Plus } from "lucide-react";
import { toast } from "sonner";
import { RecordsSection } from "@/components/records/RecordsSection";
import { Button } from "@/components/ui/Button";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { useAsync } from "@/hooks/useAsync";
import { extractApiError } from "@/lib/api/errors";
import { deleteApiConnection, fetchApiConnections, updateApiConnection } from "@/services/apiConnections";
import type { ApiConnection } from "@/types/apiConnection";
import { ApiConnectionModal } from "./ApiConnectionModal";
import { ApiConnectionRow } from "./ApiConnectionRow";
import { ApiConnectionTestModal } from "./ApiConnectionTestModal";

/**
 * "Connect any API": every HTTPS API the user added. The Netsprin apps are
 * rows here too (with a `preset`), but they have their own cards above.
 */
export function ApiConnectionsSection() {
  const list = useAsync(fetchApiConnections, [], "Could not load your APIs");
  const [editing, setEditing] = useState<ApiConnection | "new" | null>(null);
  const [testing, setTesting] = useState<ApiConnection | null>(null);
  const [removing, setRemoving] = useState<ApiConnection | null>(null);
  // A switch shows its new state at once and keeps it; a failed save takes it back.
  const [overrides, setOverrides] = useState<Record<string, boolean>>({});
  const [switching, setSwitching] = useState("");
  const rows = (list.data ?? []).filter((connection) => !connection.preset);

  async function toggle(connection: ApiConnection, on: boolean) {
    setOverrides((current) => ({ ...current, [connection.id]: on }));
    setSwitching(connection.id);
    try {
      await updateApiConnection(connection.id, { is_active: on });
    } catch (err) {
      setOverrides((current) => ({ ...current, [connection.id]: !on }));
      toast.error(extractApiError(err, `Could not switch ${connection.name} ${on ? "on" : "off"}`));
    } finally {
      setSwitching("");
    }
  }

  const add = (
    <Button size="sm" iconRight={<Plus />} onClick={() => setEditing("new")}>
      Add API
    </Button>
  );

  return (
    <RecordsSection
      title="Connect any API"
      description="Add an HTTPS API once. Then ask for things like “create the order in my shop API”."
      action={rows.length ? add : undefined}
    >
      {list.status === "loading" ? (
        <Skeleton className="h-32 rounded-[14px]" />
      ) : list.status === "error" ? (
        <EmptyState
          tone="bad"
          icon={<Plug />}
          title="Couldn't load your APIs"
          description={list.error}
          action={<Button variant="secondary" size="sm" onClick={list.reload}>Try again</Button>}
        />
      ) : rows.length ? (
        <ul className="divide-y divide-line rounded-[14px] border border-line bg-surface">
          {rows.map((connection) => (
            <ApiConnectionRow
              key={connection.id}
              connection={connection}
              active={overrides[connection.id] ?? connection.active}
              busy={switching === connection.id}
              onToggle={(on) => void toggle(connection, on)}
              onTest={() => setTesting(connection)}
              onEdit={() => setEditing(connection)}
              onRemove={() => setRemoving(connection)}
            />
          ))}
        </ul>
      ) : (
        <EmptyState icon={<Plug />} title="No APIs yet" description="Your shop, CRM or any service with an HTTPS API." action={add} />
      )}

      {editing && (
        <ApiConnectionModal
          connection={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            list.reload();
          }}
        />
      )}
      {testing && <ApiConnectionTestModal connection={testing} onClose={() => setTesting(null)} onTested={list.reload} />}
      {removing && (
        <ConfirmModal
          title={`Remove ${removing.name}?`}
          description="Automations that use it pause and ask you."
          confirmLabel="Remove"
          onClose={() => setRemoving(null)}
          onConfirm={async () => {
            try {
              toast.success(await deleteApiConnection(removing.id));
              list.reload();
              return true;
            } catch (err) {
              toast.error(extractApiError(err, `Could not remove ${removing.name}`));
              return false;
            }
          }}
        />
      )}
    </RecordsSection>
  );
}
