"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, CircleAlert } from "lucide-react";
import { buttonStyles } from "@/components/ui/button-styles";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { AUTOMATIONS_HREF, builderHref } from "@/data/autopilot";
import { useAsync } from "@/hooks/useAsync";
import { useAutomationBuilder } from "@/hooks/useAutomationBuilder";
import { fetchAutomation } from "@/services/autopilot";
import type { Automation } from "@/types/autopilot";
import { BuilderChat } from "./BuilderChat";
import { BuilderPlan } from "./BuilderPlan";

type BuilderProps = { initial: Automation | null; prompt?: string; onCreated: (id: string) => void };

function Builder({ initial, prompt, onCreated }: BuilderProps) {
  const router = useRouter();
  const builder = useAutomationBuilder(initial);
  const id = builder.automation?.id;

  // Once it exists, the address names it: a reload reopens this draft instead of building (and paying for) it again.
  // The parent hears first, so the new address isn't mistaken for a draft to load.
  useEffect(() => {
    if (!id || initial) return;
    onCreated(id);
    router.replace(builderHref(id), { scroll: false });
  }, [id, initial, onCreated, router]);

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
      <div className="lg:sticky lg:top-6">
        <BuilderChat builder={builder} prompt={prompt} />
      </div>
      <BuilderPlan builder={builder} />
    </div>
  );
}

/**
 * Autopilot → New automation (handoff 2026-12-07): `?prompt=` builds from the
 * describe box; `?id=` reopens a draft (a suggestion's, or one in progress).
 */
export function NewAutomationView() {
  const params = useSearchParams();
  const id = params.get("id") ?? "";
  const prompt = params.get("prompt") ?? undefined;
  /** The draft this page built itself: its id lands in the URL but needs no loading. */
  const [createdId, setCreatedId] = useState("");
  const reopen = id && id !== createdId ? id : "";
  const loaded = useAsync(() => (reopen ? fetchAutomation(reopen).then((detail) => detail.automation) : Promise.resolve(null)), [reopen], "Could not open that automation");
  /** A draft to reopen that hasn't arrived yet (useAsync keeps the last answer while the next loads). */
  const waiting = Boolean(reopen) && loaded.data?.id !== reopen;

  return (
    <div className="mx-auto grid w-full max-w-400 content-start gap-6 px-4 pb-16 pt-6 sm:px-6 xl:px-10">
      <Link href={AUTOMATIONS_HREF} className={buttonStyles({ variant: "ghost", size: "sm", className: "-ml-2 w-fit gap-1.5" })}>
        <ArrowLeft className="size-4" aria-hidden />
        Automations
      </Link>
      <h1 className="font-sans text-2xl font-normal tracking-normal text-ink">{reopen ? "Finish your automation" : "New automation"}</h1>
      {waiting && loaded.status === "error" ? (
        <EmptyState tone="bad" icon={<CircleAlert />} title="Couldn't open that automation" description={loaded.error} />
      ) : waiting ? (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
          <Skeleton className="h-96 rounded-[14px]" />
          <Skeleton className="h-96 rounded-[14px]" />
        </div>
      ) : (
        // Keyed by the draft read, not the URL: the address changing after a first build must not remount it.
        <Builder key={reopen || "new"} initial={reopen ? loaded.data : null} prompt={reopen ? undefined : prompt} onCreated={setCreatedId} />
      )}
    </div>
  );
}
