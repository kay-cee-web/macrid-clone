import type { AutomationStep } from "@/types/autopilot";

/**
 * The flow chart's layout (handoff 2026-12-07): start at `steps[0]`, follow
 * `next`; a condition splits into Yes (`then`) and No (`else`) side by side.
 * Branches can meet again (seen 2026-12-08: two branches both continued to
 * the same wait step), so each split runs until the first step both sides
 * reach, which is then drawn once, under the split. The backend rejects loops;
 * `seen` guards against one anyway.
 */
export type FlowNode =
  | { kind: "step"; step: AutomationStep }
  | { kind: "branch"; step: AutomationStep; yes: FlowNode[]; no: FlowNode[] };

const exitsOf = (step: AutomationStep) => (step.type === "condition" ? [step.then, step.else] : [step.next]);

/** Every step reachable from `start`, nearest first. */
function reach(start: string | null, byKey: Map<string, AutomationStep>): string[] {
  const order: string[] = [];
  const queue = start ? [start] : [];
  const visited = new Set<string>();
  while (queue.length) {
    const key = queue.shift() as string;
    const step = byKey.get(key);
    if (visited.has(key) || !step) continue;
    visited.add(key);
    order.push(key);
    for (const exit of exitsOf(step)) if (exit) queue.push(exit);
  }
  return order;
}

export function buildFlow(steps: AutomationStep[]): FlowNode[] {
  const byKey = new Map(steps.map((step) => [step.key, step]));
  const seen = new Set<string>();

  function chain(start: string | null, stop: Set<string>): FlowNode[] {
    const nodes: FlowNode[] = [];
    let current = start;
    while (current && !stop.has(current) && !seen.has(current)) {
      const step = byKey.get(current);
      if (!step) break;
      seen.add(current);
      if (step.type !== "condition") {
        nodes.push({ kind: "step", step });
        current = step.next;
        continue;
      }
      const elseReach = new Set(reach(step.else, byKey));
      const merge = reach(step.then, byKey).find((key) => elseReach.has(key)) ?? null;
      const inner = new Set(stop);
      if (merge) inner.add(merge);
      nodes.push({ kind: "branch", step, yes: chain(step.then, inner), no: chain(step.else, inner) });
      current = merge;
    }
    return nodes;
  }

  return steps.length ? chain(steps[0].key, new Set()) : [];
}
