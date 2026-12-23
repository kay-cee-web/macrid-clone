"use client";

import { useSearchParams } from "next/navigation";
import { HomeHero } from "@/components/home/HomeHero";
import { LiveActivity } from "@/components/home/LiveActivity";
import { TeamToday } from "@/components/home/TeamToday";
import { WaitingForYou } from "@/components/home/WaitingForYou";
import { useHomeBriefing } from "@/hooks/useHomeBriefing";

/**
 * Home (design "Dexisphere Home", 2026-12-23): hand a task off at the top,
 * then the team's day underneath — real counts, the items waiting on the user
 * (reviewed in place) and what just happened. Every workflow card lives on
 * Workbench › Workflows now.
 */
export function AgentsHome() {
  const searchParams = useSearchParams();
  // One briefing read feeds both the counts and the review stack.
  const briefing = useHomeBriefing();

  return (
    <div className="min-h-full">
      {/* `?task=` still drafts here: a skill's "Use" lands on home with `/slug` to finish typing. */}
      <HomeHero initialTask={searchParams.get("task") ?? ""} />

      {/* The page's full width, in the same container as the Agent hub and Workbench. */}
      <div className="mx-auto grid w-full max-w-400 gap-5 px-4 pb-20 sm:px-8 xl:px-14">
        <TeamToday pulse={briefing.data?.pulse ?? null} pulseFailed={briefing.status === "error"} />
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
          <WaitingForYou briefing={briefing} />
          <LiveActivity />
        </div>
      </div>
    </div>
  );
}
