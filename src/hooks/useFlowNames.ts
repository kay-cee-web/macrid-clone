"use client";

import { useMemo } from "react";
import { useAsync } from "@/hooks/useAsync";
import { fetchApiConnections } from "@/services/apiConnections";
import type { AutomationStep } from "@/types/autopilot";

/**
 * Names the flow chart looks up by id: an http step's connection. Read only
 * when the automation has an http step; a failed read just leaves the id out.
 */
export function useFlowNames(steps: AutomationStep[]) {
  const needsConnections = steps.some((step) => step.type === "http" && step.connectionId);
  const connections = useAsync(
    () => (needsConnections ? fetchApiConnections() : Promise.resolve([])),
    [needsConnections],
    "Could not load your connections",
  );
  return useMemo(
    () => ({ connections: new Map((connections.data ?? []).map((connection) => [connection.id, connection.name])) }),
    [connections.data],
  );
}
