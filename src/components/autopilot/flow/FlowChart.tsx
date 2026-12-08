import { Zap } from "lucide-react";
import { buildFlow } from "@/lib/autopilot/flow";
import { cn } from "@/lib/cn";
import type { Automation } from "@/types/autopilot";
import { FlowBox } from "./FlowBox";
import { FlowNodes, Line, type FlowExtras } from "./FlowNodes";

type FlowChartProps = FlowExtras & {
  automation: Pick<Automation, "triggerLabel" | "triggerConfig" | "steps">;
  className?: string;
};

/** "subject contains invoice · from contains acme" out of the trigger's config, for its box. */
function configWords(config: Record<string, unknown>): string {
  return Object.entries(config)
    .filter(([, value]) => value !== null && value !== "" && !(Array.isArray(value) && !value.length))
    .map(([key, value]) => `${key.replace(/_/g, " ")} ${Array.isArray(value) ? value.join(", ") : String(value)}`)
    .slice(0, 3)
    .join(" · ");
}

/**
 * The automation read top to bottom (handoff 2026-12-07): the trigger, then
 * every step from `steps[0]`. Read-only. Wide charts scroll sideways inside
 * their own box; nothing in it sticks out vertically.
 */
export function FlowChart({ automation, className, ...extras }: FlowChartProps) {
  const nodes = buildFlow(automation.steps);

  return (
    <div className={cn("overflow-x-auto rounded-[14px] border border-line bg-raised/40 p-5", className)}>
      <div className="mx-auto flex w-max min-w-full flex-col items-center">
        <FlowBox Icon={Zap} tone="trigger" title={automation.triggerLabel || "When it starts"} detail={configWords(automation.triggerConfig) || undefined} />
        {nodes.length > 0 ? (
          <>
            <Line />
            <FlowNodes nodes={nodes} extras={extras} />
          </>
        ) : (
          <p className="pt-4 text-sm text-muted">No steps yet.</p>
        )}
      </div>
    </div>
  );
}
