"use client";

import { useCallback } from "react";
import { WorkspaceConnectorFlows } from "@/components/plugins/ConnectorFlows";
import { ConnectorShelf } from "@/components/records/ConnectorShelf";
import { RecordsSection } from "@/components/records/RecordsSection";
import { APP_CONNECTORS } from "@/data/connectors/apps";
import { useConnectLanding } from "@/hooks/useConnectLanding";
import { useWorkspaceConnections } from "@/hooks/useWorkspaceSetup";
import { refreshSetup } from "@/lib/setup/store";
import { ApiConnectionsSection } from "./ApiConnectionsSection";

/** The label `connectionSources` gives the apps group when its read fails. */
const APPS_PROBLEM = "Could not load your connected apps";

/**
 * Autopilot → Connections (handoff 2026-12-07): the three Netsprin apps on top,
 * then any API. One-click connect comes back here, so this page reads its
 * landing query too.
 */
export function ConnectionsView() {
  const reread = useCallback(() => void refreshSetup(), []);
  useConnectLanding(reread);
  const problem = useWorkspaceConnections()?.problems.find((line) => line.startsWith(APPS_PROBLEM));

  return (
    <div className="mx-auto grid w-full max-w-400 content-start gap-10 px-4 pb-16 pt-8 sm:px-6 xl:px-10">
      <header className="grid gap-2">
        <h1 className="font-sans text-2xl font-normal tracking-normal text-ink">Connections</h1>
        <p className="max-w-[62ch] text-sm text-muted">What your automations and AI employees can work in.</p>
      </header>

      <RecordsSection
        title="Apps"
        description="One click, and a free account there is enough. Paid with your Dexisphere tokens; each app's plan limits still apply."
      >
        {problem && <p className="text-sm text-warn">{problem}</p>}
        <WorkspaceConnectorFlows>
          <ConnectorShelf connectors={APP_CONNECTORS} />
        </WorkspaceConnectorFlows>
      </RecordsSection>

      <ApiConnectionsSection />
    </div>
  );
}
