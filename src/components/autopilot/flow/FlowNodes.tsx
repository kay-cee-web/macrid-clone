import { stepIcon } from "@/data/autopilot";
import { cn } from "@/lib/cn";
import type { FlowNode } from "@/lib/autopilot/flow";
import { stepWords } from "@/lib/autopilot/words";
import type { AutomationStep, StepStat } from "@/types/autopilot";
import { FlowBox } from "./FlowBox";

export type FlowExtras = {
  stats?: Record<string, StepStat>;
  /** Test results by step key. */
  results?: Record<string, string>;
  names?: { connections?: Map<string, string>; employees?: Map<string, string> };
};

/** A line between boxes; `grow` fills a short branch down to where the branches meet. */
export const Line = ({ grow }: { grow?: boolean }) => <span aria-hidden className={cn("w-px bg-line", grow ? "min-h-5 flex-1" : "h-5")} />;

const End = () => <span className="rounded-full bg-raised px-2 py-0.5 text-[11px] text-faint ring-1 ring-inset ring-line">End</span>;

function StepBox({ step, extras }: { step: AutomationStep; extras: FlowExtras }) {
  const words = stepWords(step, extras.names);
  return (
    <FlowBox Icon={stepIcon(step.type, step.tool)} title={step.title || words} detail={step.title ? words : undefined}
      stat={extras.stats?.[step.key]} result={extras.results?.[step.key]} />
  );
}

/** A branch column carries on to the meeting point unless its own last step ends the run. */
const continues = (nodes: FlowNode[]) => {
  const last = nodes.at(-1);
  return !last || last.kind === "branch" || last.step.next !== null;
};

function Branch({ label, side, nodes, joins, extras }: { label: string; side: "yes" | "no"; nodes: FlowNode[]; joins: boolean; extras: FlowExtras }) {
  // Half a horizontal rule at the top (and bottom, when the branches meet again), so the two sides join at any width.
  const half = side === "yes" ? "left-1/2 right-0" : "left-0 right-1/2";
  const meets = joins && continues(nodes);
  return (
    <div className="relative flex flex-col items-center px-3">
      <span aria-hidden className={cn("absolute top-0 h-px bg-line", half)} />
      <Line />
      <span className="rounded-full bg-raised px-2 py-0.5 text-[11px] font-medium text-muted ring-1 ring-inset ring-line">{label}</span>
      <Line />
      <FlowNodes nodes={nodes} extras={extras} />
      {meets ? <Line grow /> : <End />}
      {meets && <span aria-hidden className={cn("absolute bottom-0 h-px bg-line", half)} />}
    </div>
  );
}

/** Boxes top to bottom; a condition splits into Yes and No side by side, which meet again when the next step is shared. */
export function FlowNodes({ nodes, extras }: { nodes: FlowNode[]; extras: FlowExtras }) {
  return (
    <div className="flex flex-col items-center">
      {nodes.map((node, index) => {
        const last = index === nodes.length - 1;
        if (node.kind === "step") {
          return (
            <div key={node.step.key} className="flex flex-col items-center">
              <StepBox step={node.step} extras={extras} />
              {!last && <Line />}
            </div>
          );
        }
        return (
          <div key={node.step.key} className="flex flex-col items-center">
            <StepBox step={node.step} extras={extras} />
            <Line />
            <div className="grid grid-flow-col items-stretch">
              <Branch label="Yes" side="yes" nodes={node.yes} joins={!last} extras={extras} />
              <Branch label="No" side="no" nodes={node.no} joins={!last} extras={extras} />
            </div>
            {!last && <Line />}
          </div>
        );
      })}
    </div>
  );
}
