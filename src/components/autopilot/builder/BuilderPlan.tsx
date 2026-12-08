"use client";

import { useRouter } from "next/navigation";
import { FlaskConical, Power } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Pill } from "@/components/ui/Pill";
import { automationHref, automationStatus, runStatus } from "@/data/autopilot";
import type { AutomationBuilder } from "@/hooks/useAutomationBuilder";
import { EMAIL_TRIGGERS } from "@/lib/autopilot/triggerForm";
import { FlowChart } from "../flow/FlowChart";
import { RunStepRow } from "../RunStepRow";
import { EmailTriggerForm } from "./EmailTriggerForm";
import { WebhookNotice } from "./WebhookNotice";

/**
 * The builder's right side: the plan in plain words, the trigger, the flow
 * chart (with test results once tested), then Test and Turn on.
 */
export function BuilderPlan({ builder }: { builder: AutomationBuilder }) {
  const router = useRouter();
  const { automation, test, busy, live } = builder;
  if (!automation) {
    return (
      <div className="grid min-h-[28rem] place-items-center rounded-[14px] border border-dashed border-line p-6 text-center text-sm text-muted">
        The plan and its flow chart show here once it&apos;s built.
      </div>
    );
  }

  const status = automationStatus(automation.status);
  const results = Object.fromEntries((test?.steps ?? []).map((step) => [step.stepKey, step.status]));
  const titles = new Map(automation.steps.map((step) => [step.key, step]));

  async function turnOn() {
    const on = await builder.turnOn();
    if (on && on.triggerType !== "webhook") router.push(automationHref(on.id));
  }

  return (
    <div className="grid content-start gap-5">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="min-w-0 flex-1 truncate text-lg font-medium text-ink">{automation.name || "Untitled automation"}</h2>
        <Pill tone={status.tone} dot>{status.label}</Pill>
      </div>
      {automation.summary.length > 0 && (
        <ul className="grid list-disc gap-1 pl-5 text-sm text-ink marker:text-faint">
          {automation.summary.map((lineText) => <li key={lineText}>{lineText}</li>)}
        </ul>
      )}
      {EMAIL_TRIGGERS.includes(automation.triggerType) && (
        <details className="rounded-[14px] border border-line bg-surface p-4">
          <summary className="text-sm font-medium text-ink">Trigger settings</summary>
          <div className="pt-3">
            <EmailTriggerForm key={automation.version} automation={automation} busy={Boolean(busy)} onApply={(sentence) => void builder.say(sentence)} />
          </div>
        </details>
      )}
      <FlowChart automation={automation} results={test ? results : undefined} />

      {live?.triggerType === "webhook" ? (
        <WebhookNotice automation={live} />
      ) : (
        <div className="flex flex-wrap items-center justify-end gap-2">
          <Button variant="secondary" loading={busy === "test"} disabled={Boolean(busy)} icon={<FlaskConical className="size-4" />} onClick={() => void builder.runTest()}>
            Test
          </Button>
          <Button loading={busy === "activate"} disabled={Boolean(busy)} icon={<Power className="size-4" />} onClick={() => void turnOn()}>
            Turn on
          </Button>
        </div>
      )}

      {test && (
        <section className="grid gap-2">
          <h3 className="flex items-center gap-2 text-sm font-medium text-ink">
            Test run <Pill tone={runStatus(test.run.status).tone}>{runStatus(test.run.status).label}</Pill>
            <span className="text-xs font-normal text-muted">Nothing was sent.</span>
          </h3>
          <ul className="divide-y divide-line overflow-hidden rounded-[14px] border border-line bg-surface">
            {test.steps.map((ran) => <RunStepRow key={ran.id} ran={ran} step={titles.get(ran.stepKey)} />)}
          </ul>
        </section>
      )}
    </div>
  );
}
