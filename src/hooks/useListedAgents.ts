"use client";

import { useMemo, useSyncExternalStore } from "react";
import { useAgents } from "@/hooks/useAgents";
import { getEmployeeAgentIds, getServerEmployeeAgentIds, subscribeEmployeeAgents } from "@/lib/employees/agentIds";

/**
 * The agents a list shows: every agent except the ones employees work
 * through (they live under Autopilot → Employees). Use `useAgents` where an
 * agent is looked up rather than listed.
 */
export function useListedAgents() {
  const state = useAgents();
  const hidden = useSyncExternalStore(subscribeEmployeeAgents, getEmployeeAgentIds, getServerEmployeeAgentIds);
  const agents = useMemo(
    () => (hidden?.size ? state.agents.filter((agent) => !hidden.has(agent.id)) : state.agents),
    [state.agents, hidden],
  );
  return { ...state, agents };
}
