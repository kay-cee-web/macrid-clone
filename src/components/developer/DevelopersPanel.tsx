"use client";

import { CircleAlert } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { useAsync } from "@/hooks/useAsync";
import { DEXISPHERE_DOCS_URL } from "@/lib/config";
import { fetchApiKeys } from "@/services/developer";
import { PanelHeading } from "@/components/app/SettingsPanels";
import { ApiKeysCard } from "./ApiKeysCard";
import { ConnectedAppsCard } from "./ConnectedAppsCard";
import { WebhooksCard } from "./webhooks/WebhooksCard";

/**
 * Settings › Developers: call Dexisphere from code (API keys), connect AI apps
 * over MCP, and get events by webhook. The keys and MCP apps share one read of
 * /api-keys; webhooks load on their own card.
 */
export function DevelopersPanel() {
  const load = useAsync(fetchApiKeys, [], "Could not load your API keys");

  return (
    <div className="grid gap-10">
      <PanelHeading
        title="Developers"
        description="Call Dexisphere from your own code, connect AI apps over MCP, and get events by webhook."
      />

      {load.status === "error" ? (
        <p role="alert" className="flex flex-wrap items-center gap-2 rounded-xl bg-bad-soft px-4 py-3 text-sm text-bad">
          <CircleAlert className="size-4" />
          {load.error}
          <Button variant="ghost" size="sm" className="ml-auto" loading={load.refreshing} onClick={load.reload}>
            Try again
          </Button>
        </p>
      ) : !load.data ? (
        <div className="grid gap-4">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-40 w-full rounded-2xl" />
        </div>
      ) : (
        <>
          <ApiKeysCard load={load.data} onChanged={load.reload} />
          <ConnectedAppsCard
            mcpUrl={load.data.mcpUrl}
            apps={load.data.keys.filter((key) => key.source === "mcp")}
            onChanged={load.reload}
          />
        </>
      )}

      {/* Outside the /api-keys branch: webhooks have their own read and show even when that one failed. */}
      <WebhooksCard docsUrl={load.data?.docsUrl || DEXISPHERE_DOCS_URL} />
    </div>
  );
}
