"use client";

import { Check, CircleCheck, CircleDashed } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Pill } from "@/components/ui/Pill";
import { missingNeeds, NEEDS, roleLook, scheduleWords, setUpTitle } from "@/data/roles";
import { cn } from "@/lib/cn";
import type { WorkbenchRole } from "@/types/workbenchRole";
import { NeedFix } from "./MissingNeeds";

/**
 * A Workbench role card (handoff v2): the workflow tile's cover art with the
 * category eyebrow, Ready / Partly, the role, what it's for and three ✓
 * outcomes; under it the label, a "Role" tag and Set up. While the role still
 * misses something the button becomes the fix ("Connect Creativeklux"). The
 * title stretches over the tile and opens the dialog either way, which shows
 * what's missing before anything is created.
 */
export function RoleCard({ role, onSetUp, disabled }: { role: WorkbenchRole; onSetUp: () => void; disabled?: boolean }) {
  const { Icon, glow } = roleLook(role.category);
  const ready = role.ready === "ready";
  const fix = missingNeeds(role.needs, role.missing).find((need) => NEEDS[need]);

  return (
    <article data-disabled={disabled || undefined} className="group relative grid content-start gap-3 transition-opacity data-disabled:opacity-60">
      <div className="@container relative aspect-16/10 overflow-hidden rounded-2xl bg-night shadow-float ring-1 ring-line">
        <div
          aria-hidden
          className={cn(
            "absolute inset-0 bg-radial-[at_15%_0%] to-transparent to-75% opacity-90 transition-transform duration-500 group-hover:scale-110",
            glow,
          )}
        />
        <Icon aria-hidden strokeWidth={1} className="absolute -bottom-8 -right-6 size-44 text-night-ink/10 transition-transform duration-500 group-hover:-rotate-6" />

        <div className="relative flex h-full flex-col justify-between gap-2 p-4 @sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <span className="truncate font-mono text-xs uppercase tracking-[0.08em] text-night-ink/75">{role.category}</span>
            <span
              title={ready ? "Works end to end today" : role.missing.join(" ") || "Some of it needs a connection first"}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-night/45 px-2.5 py-1 text-xs text-night-ink backdrop-blur"
            >
              {ready ? <CircleCheck aria-hidden className="size-3.5" /> : <CircleDashed aria-hidden className="size-3.5" />}
              {ready ? "Ready" : "Partly"}
            </span>
          </div>

          <div className="grid max-w-[92%] gap-1.5">
            <p className="truncate font-display text-xl font-medium leading-tight tracking-tight text-night-ink @sm:text-2xl">{role.label}</p>
            <p className="hidden text-sm leading-snug text-night-ink/70 @sm:line-clamp-1">{role.about}</p>
            <ul className="grid gap-0.5">
              {role.outcomes.map((outcome) => (
                <li key={outcome} className="flex min-w-0 items-center gap-1.5 text-xs text-night-ink/85">
                  <Check aria-hidden className="size-3.5 shrink-0 text-good" />
                  <span className="truncate">{outcome}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="flex min-w-0 items-center gap-2 px-1">
        <h3 className="min-w-0 flex-1 font-sans text-base font-medium tracking-normal text-ink group-hover:text-accent">
          <button
            type="button"
            onClick={onSetUp}
            disabled={disabled}
            aria-label={`${setUpTitle(role.label)}. ${role.about} Usually ${scheduleWords(role.defaultSchedule)}.`}
            className="block w-full truncate text-left after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-accent"
          >
            {role.label}
          </button>
        </h3>
        <Pill className="shrink-0">Role</Pill>
        {/* Above the stretched title, so it is its own button. */}
        <div className="relative z-10 shrink-0">
          {fix ? (
            <NeedFix need={fix} compact />
          ) : (
            <Button size="sm" onClick={onSetUp} disabled={disabled}>
              Set up
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
