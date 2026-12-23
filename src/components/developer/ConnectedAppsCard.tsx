"use client";

import { useState } from "react";
import { Plug } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { CopyField } from "@/components/ui/CopyField";
import { EmptyState } from "@/components/ui/EmptyState";
import { extractApiError } from "@/lib/api/errors";
import { timeAgo } from "@/lib/format";
import { deleteApiKey } from "@/services/developer";
import type { ApiKey } from "@/types/developer";
import { CardHeader } from "./CardHeader";

const STEPS = [
  "In Claude or ChatGPT, add a custom connector and paste this URL.",
  "Sign in with your Dexisphere email and password, then allow access.",
  "The app appears below. It asks you before it emails customers, deletes anything or uses Dexisphere tokens.",
];

export function ConnectedAppsCard({ mcpUrl, apps, onChanged }: { mcpUrl: string; apps: ApiKey[]; onChanged: () => void }) {
  const [disconnecting, setDisconnecting] = useState<ApiKey | null>(null);

  async function confirmDisconnect() {
    if (!disconnecting) return false;
    try {
      toast.success(await deleteApiKey(disconnecting.id));
      onChanged();
      return true;
    } catch (err) {
      toast.error(extractApiError(err, "Could not disconnect that app"));
      return false;
    }
  }

  return (
    <section className="grid gap-4">
      <CardHeader title="Connected AI apps" description="Let Claude, ChatGPT or Cursor work in Dexisphere through your agents." />

      {mcpUrl && <CopyField label="MCP URL" value={mcpUrl} />}

      <ol className="grid gap-2 text-sm text-muted">
        {STEPS.map((step, index) => (
          <li key={index} className="flex gap-2.5">
            <span className="grid size-5 shrink-0 place-items-center rounded-full bg-raised font-mono text-xs text-ink ring-1 ring-inset ring-line">
              {index + 1}
            </span>
            <span className="min-w-0 flex-1">{step}</span>
          </li>
        ))}
      </ol>

      {apps.length === 0 ? (
        <EmptyState icon={<Plug />} title="No AI apps connected yet" description="Add the MCP URL above in your AI app to connect it." />
      ) : (
        <div className="divide-y divide-line overflow-hidden rounded-[14px] border border-line bg-surface">
          {apps.map((app) => (
            <div key={app.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
              <div className="grid min-w-0 gap-0.5">
                <span className="truncate text-sm font-medium text-ink">{app.name}</span>
                <span className="text-xs text-muted">
                  Connected {timeAgo(app.createdAt) || "recently"}
                  {app.lastUsedAt && ` · last used ${timeAgo(app.lastUsedAt)}`}
                </span>
              </div>
              <Button variant="secondary" size="sm" className="shrink-0" onClick={() => setDisconnecting(app)}>
                Disconnect
              </Button>
            </div>
          ))}
        </div>
      )}

      {disconnecting && (
        <ConfirmModal
          title={`Disconnect ${disconnecting.name}?`}
          description="It loses access to Dexisphere right away. You can connect it again any time."
          confirmLabel="Disconnect"
          onConfirm={confirmDisconnect}
          onClose={() => setDisconnecting(null)}
        />
      )}
    </section>
  );
}
