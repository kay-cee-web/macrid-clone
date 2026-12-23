"use client";

import { useRef, useState } from "react";
import { ComposerWithAttachments } from "@/components/chat/ComposerWithAttachments";
import { SuggestionChips } from "@/components/chat/SuggestionChips";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { AnnouncementPill } from "@/components/ui/AnnouncementPill";
import { TokenBalance } from "@/components/workspace/TokenBalance";
import { useHandOff } from "@/hooks/useHandOff";
import { AssigneeSelect } from "./AssigneeSelect";

const PILL = "h-10 rounded-full border border-line bg-surface/80 px-4 shadow-float backdrop-blur";

/**
 * Home's top: the token balance and the bell, the headline and the composer
 * that hands a task off, to a new agent or one picked under "Give it to". A
 * suggestion fills the composer (rather than sending) so the user can still
 * choose who gets it.
 */
export function HomeHero({ initialTask }: { initialTask: string }) {
  const [task, setTask] = useState(initialTask);
  const [assignee, setAssignee] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { handOff, creating } = useHandOff();

  const fill = (text: string) => {
    setTask(text);
    textareaRef.current?.focus();
  };

  return (
    <section className="relative isolate overflow-hidden">
      {/* The design's glow over a grid, fading out before the sections below. */}
      <div aria-hidden className="absolute inset-0 -z-10 overflow-hidden [mask-image:linear-gradient(#000_55%,transparent)]">
        <div className="absolute inset-[-15%] bg-aurora opacity-70 blur-3xl animate-aurora dark:opacity-50" />
        <div className="absolute inset-0 bg-grid" />
      </div>

      {/* Holds its height while the balance is still unknown, so the hero doesn't jump when it appears. */}
      <div className="flex min-h-14 items-center justify-end gap-2 px-4 pt-4 sm:px-6">
        <TokenBalance className={PILL} />
        {/* Phones already have the bell in the top bar. */}
        <NotificationBell floating className="hidden lg:inline-flex" />
      </div>

      <div className="mx-auto grid w-full max-w-225 justify-items-center gap-7 px-4 pb-16 pt-8 text-center sm:px-8 lg:pb-20 lg:pt-20">
        <AnnouncementPill href="/agents/workbench">Hire a ready-made role that works on its own schedule</AnnouncementPill>

        <h1 className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">
          What should your agent run overnight?
        </h1>

        <ComposerWithAttachments
          id="new-agent-task"
          label="Describe a task to hand off"
          value={task}
          onChange={setTask}
          onSubmit={(value, images) => handOff(value, images, assignee)}
          submitting={creating}
          submitLabel={assignee ? "Hand off" : "Create agent"}
          placeholder="Describe a task to hand off… e.g. every weekday at 8, find 20 new dental clinics in Austin and email each one an intro"
          textareaRef={textareaRef}
          tools={<AssigneeSelect value={assignee} onChange={setAssignee} disabled={creating} />}
          className="w-full text-left"
        />

        <SuggestionChips onPick={fill} disabled={creating} />
      </div>
    </section>
  );
}
