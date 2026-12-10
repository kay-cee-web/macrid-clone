"use client";

import { useState } from "react";
import { IdeaBrowser } from "@/components/agents/IdeaBrowser";
import { WorkspaceConnectorFlows } from "@/components/plugins/ConnectorFlows";
import { RoleSetupModal } from "@/components/roles/RoleSetupModal";
import { Button } from "@/components/ui/Button";
import { useAsync } from "@/hooks/useAsync";
import { useCreateAgent } from "@/hooks/useCreateAgent";
import { fetchRoles } from "@/services/workbenchRoles";
import type { Idea } from "@/types/idea";
import type { WorkbenchRole } from "@/types/workbenchRole";
import { WorkbenchTabs } from "./WorkbenchTabs";

/**
 * Every standing task, across categories, with the role cards first (handoff
 * v2). No agent is open here, so picking a task makes the agent and opens its
 * chat with the task already sent — as on home — and setting up a role makes
 * a named agent that already runs its routine.
 */
export function WorkflowsCatalog() {
  const { create, creating } = useCreateAgent();
  const roles = useAsync(fetchRoles, [], "Could not load the roles");
  const [settingUp, setSettingUp] = useState<WorkbenchRole | null>(null);
  const use = (idea: Idea) => void create(idea.description, [], { send: true });

  return (
    <div className="mx-auto grid w-full max-w-400 gap-8 px-4 pb-20 pt-10 sm:px-8 xl:px-14">
      <WorkbenchTabs />

      <header className="grid gap-2">
        <h1 className="font-sans text-2xl font-normal tracking-normal text-ink">Workflows</h1>
        <p className="max-w-[62ch] text-sm text-muted">
          Ready-made work and roles. Pick one and it becomes an agent of its own, already at work.
        </p>
      </header>

      {roles.status === "error" && (
        // The workflows still work without the roles, so this is a line, not a wall.
        <p className="flex flex-wrap items-center gap-2 text-sm text-muted">
          {roles.error}
          <Button variant="ghost" size="sm" onClick={roles.reload}>
            Try again
          </Button>
        </p>
      )}

      <IdeaBrowser
        heading={null}
        action="Use"
        onPick={use}
        disabled={creating}
        roles={roles.data ?? []}
        onSetUp={setSettingUp}
        onConnected={roles.reload}
      />

      {settingUp && (
        // Its own flows, so the dialog's "Connect …" works where it opens.
        <WorkspaceConnectorFlows onChanged={roles.reload}>
          <RoleSetupModal role={roles.data?.find((role) => role.role === settingUp.role) ?? settingUp} onClose={() => setSettingUp(null)} />
        </WorkspaceConnectorFlows>
      )}
    </div>
  );
}
