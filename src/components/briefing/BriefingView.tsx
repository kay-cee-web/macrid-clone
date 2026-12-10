"use client";

import { useState } from "react";
import { RefreshCw } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { useAsync } from "@/hooks/useAsync";
import { usePolling } from "@/hooks/usePolling";
import { timeAgo } from "@/lib/format";
import { fetchBriefing } from "@/services/briefing";
import { BriefingKnow } from "./BriefingKnow";
import { BriefingNeeds } from "./BriefingNeeds";
import { BriefingPulse } from "./BriefingPulse";
import { BriefingToday } from "./BriefingToday";

/** Handoff v2: every five minutes while the tab is visible (it was hourly). */
const REFRESH_MS = 5 * 60_000;

/**
 * The briefing — what needs the user today, or that nothing does.
 *
 * Everything here is gathered and ranked server-side in plain SQL, so the
 * numbers are the account's own and none of them can be invented. Since v2 it
 * is also the one place for what waits on the user — inbox replies, replies to
 * approve, automation fixes — and their buttons come in the payload. After any
 * of them runs, and on Refresh, it gathers again with `?refresh=1`.
 */
export function BriefingView({
  onAct,
  showGreeting = false,
}: {
  /** Hands one sentence to the agent. The caller decides which agent and where it lands. */
  onAct: (instruction: string) => void;
  showGreeting?: boolean;
}) {
  /** Whether the next read skips the server's cache. Set with the reload, so the loader it runs sees it. */
  const [fresh, setFresh] = useState(false);
  const { data, status, error, refreshing, reload } = useAsync(
    () => fetchBriefing({ refresh: fresh }),
    [],
    "Could not load your briefing",
  );
  const regather = () => {
    setFresh(true);
    reload();
  };
  usePolling(() => {
    setFresh(false);
    reload();
  }, REFRESH_MS, status === "ready");

  if (status === "error") {
    return (
      <div className="grid gap-3">
        <Alert>{error}</Alert>
        <div>
          <Button variant="secondary" size="sm" onClick={reload}>
            Try again
          </Button>
        </div>
      </div>
    );
  }

  if (status === "loading" || !data) {
    return (
      <div className="grid gap-6">
        <BriefingPulse pulse={null} />
        <div className="grid gap-2.5">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-24 w-full rounded-[14px]" />
          <Skeleton className="h-24 w-full rounded-[14px]" />
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-8">
      {showGreeting && data.greeting && (
        <h1 className="text-2xl font-semibold tracking-tight">{data.greeting}</h1>
      )}

      <BriefingPulse pulse={data.pulse} />

      <BriefingNeeds needs={data.needs} more={data.needsMore} onAct={onAct} onDone={regather} />
      <BriefingToday today={data.today} onAct={onAct} />
      <BriefingKnow know={data.know} onDone={regather} />

      <div className="flex items-center gap-3 text-xs text-muted">
        {/* The read is cached, so saying when it was gathered is not a detail. */}
        {data.builtAt && <span>Gathered {timeAgo(data.builtAt)}</span>}
        <Button
          variant="ghost"
          size="sm"
          onClick={regather}
          disabled={refreshing}
          icon={<RefreshCw className={refreshing ? "size-3.5 animate-spin" : "size-3.5"} />}
        >
          Refresh
        </Button>
      </div>
    </div>
  );
}
