"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CircleAlert } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { buttonStyles } from "@/components/ui/button-styles";
import { EmptyState } from "@/components/ui/EmptyState";
import { FilterChips } from "@/components/ui/FilterChips";
import { Skeleton } from "@/components/ui/Skeleton";
import { AUTOMATIONS_HREF } from "@/data/autopilot";
import { useAsync } from "@/hooks/useAsync";
import { useFlowNames } from "@/hooks/useFlowNames";
import { usePolling } from "@/hooks/usePolling";
import { fetchAutomation } from "@/services/autopilot";
import { FlowChart } from "../flow/FlowChart";
import { ChangeItBox } from "./ChangeItBox";
import { DetailHeader } from "./DetailHeader";
import { PlanTab, VersionsTab } from "./PlanTab";
import { RunsTab } from "./RunsTab";

const TABS = [
  { value: "runs", label: "Runs" },
  { value: "versions", label: "Versions" },
  { value: "plan", label: "Plan" },
];
const POLL_MS = 30_000;

/** One automation (handoff 2026-12-07): the chart with each step's numbers, Change it, and its runs, versions and plan. */
export function AutomationDetailView({ id }: { id: string }) {
  const [tab, setTab] = useState("runs");
  const [refreshKey, setRefreshKey] = useState(0);
  const detail = useAsync(() => fetchAutomation(id), [id, refreshKey], "Could not open that automation");
  const names = useFlowNames(detail.data?.automation.steps ?? []);
  const reload = () => setRefreshKey((n) => n + 1);
  usePolling(reload, POLL_MS);
  const container = "mx-auto grid w-full max-w-400 content-start gap-6 px-4 pb-16 pt-6 sm:px-6 xl:px-10";
  const back = (
    <Link href={AUTOMATIONS_HREF} className={buttonStyles({ variant: "ghost", size: "sm", className: "-ml-2 w-fit gap-1.5" })}>
      <ArrowLeft className="size-4" aria-hidden />
      Automations
    </Link>
  );

  if (!detail.data) {
    return (
      <div className={container}>
        {back}
        {detail.status === "error" ? (
          <EmptyState tone="bad" icon={<CircleAlert />} title="Couldn't open that automation" description={detail.error}
            action={<Button variant="secondary" size="sm" onClick={detail.reload}>Try again</Button>} />
        ) : (
          <><Skeleton className="h-10 w-1/2" /><Skeleton className="h-96 rounded-[14px]" /></>
        )}
      </div>
    );
  }

  const { automation, stepStats, versions } = detail.data;
  return (
    <div className={container}>
      {back}
      <DetailHeader automation={automation} onChanged={reload} />
      {automation.status === "error" && (
        <Alert>
          {automation.lastError && <span className="block">{automation.lastError}</span>}
          Stopped after 5 failed runs in a row. Change it or turn it back on.
        </Alert>
      )}
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,28rem)]">
        <div className="grid gap-4">
          <FlowChart automation={automation} stats={stepStats} names={names} />
          <ChangeItBox automationId={automation.id} onChanged={reload} />
        </div>
        <div className="grid gap-4">
          <FilterChips label="Automation" value={tab} items={TABS} onChange={setTab} />
          {tab === "runs" && <RunsTab automationId={automation.id} refreshKey={refreshKey} />}
          {tab === "versions" && <VersionsTab versions={versions} />}
          {tab === "plan" && <PlanTab automation={automation} />}
        </div>
      </div>
    </div>
  );
}
