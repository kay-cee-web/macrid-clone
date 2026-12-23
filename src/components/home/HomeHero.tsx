"use client";

import { useRef, useState } from "react";
import { ComposerWithAttachments } from "@/components/chat/ComposerWithAttachments";
import { SuggestionChips } from "@/components/chat/SuggestionChips";
import { AnnouncementPill } from "@/components/ui/AnnouncementPill";
import { TokenBalance } from "@/components/workspace/TokenBalance";
import { useAuth } from "@/hooks/useAuth";
import { useDayPart } from "@/hooks/useGreeting";
import { useHandOff } from "@/hooks/useHandOff";
import { firstName } from "@/lib/format";
import { salutationOf } from "@/lib/greeting";
import { AssigneeSelect } from "./AssigneeSelect";

const PILL = "h-10 rounded-full border border-line bg-surface/80 px-4 shadow-float backdrop-blur";

/**
 * Home's top: the greeting, the headline and the composer that hands a task
 * off, to a new agent or one picked under "Give it to". A suggestion fills the
 * composer (rather than sending) so the user can still choose who gets it.
 */
export function HomeHero({ initialTask }: { initialTask: string }) {
  const [task, setTask] = useState(initialTask);
  const [assignee, setAssignee] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { handOff, creating } = useHandOff();
  const { user } = useAuth();
  // Null on the server: the hour is the viewer's own, so the line lands after mount.
  const part = useDayPart();
  const name = firstName(user?.name);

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
      <div className="flex min-h-14 items-center justify-end px-4 pt-4 sm:px-6">
        <TokenBalance className={PILL} />
      </div>

      <div className="mx-auto grid w-full max-w-225 justify-items-center gap-6 px-4 pb-14 pt-4 text-center sm:px-8 lg:pt-8">
        <AnnouncementPill href="#team-today">Your agents&apos; day now shows right here on Home</AnnouncementPill>

        <div className="grid gap-2">
          <p className="min-h-6 font-medium text-muted">{part && `${salutationOf(part)}${name ? `, ${name}` : ""}.`}</p>
          <h1 className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">
            What should your agent run overnight?
          </h1>
        </div>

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
