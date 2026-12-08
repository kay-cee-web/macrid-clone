"use client";

import { useMemo } from "react";
import { useAsync } from "@/hooks/useAsync";
import { fetchApiConnections } from "@/services/apiConnections";
import { fetchEmployees } from "@/services/employees";
import type { AutomationStep } from "@/types/autopilot";

/**
 * Names the flow chart looks up by id: an http step's connection and an
 * ask_agent step's employee. Each is read only when a step needs it; a failed
 * read just leaves the id out.
 */
export function useFlowNames(steps: AutomationStep[]) {
  const needsConnections = steps.some((step) => step.type === "http" && step.connectionId);
  const connections = useAsync(
    () => (needsConnections ? fetchApiConnections() : Promise.resolve([])),
    [needsConnections],
    "Could not load your connections",
  );
  const needsEmployees = steps.some((step) => step.type === "ask_agent" && step.employeeId);
  const employees = useAsync(() => (needsEmployees ? fetchEmployees() : Promise.resolve([])), [needsEmployees], "Could not load your employees");
  return useMemo(
    () => ({
      connections: new Map((connections.data ?? []).map((connection) => [connection.id, connection.name])),
      employees: new Map((employees.data ?? []).map((employee) => [employee.id, employee.displayName])),
    }),
    [connections.data, employees.data],
  );
}
