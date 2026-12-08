"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { TaskComposer } from "@/components/agents/TaskComposer";
import { Spinner } from "@/components/ui/Spinner";
import type { AutomationBuilder } from "@/hooks/useAutomationBuilder";
import { cn } from "@/lib/cn";
import { MIN_PROMPT } from "../DescribeBox";

/** A revision wants at least 3 characters (probed 2026-12-08). */
const MIN_CHANGE = 3;

/**
 * The builder's left side: what was asked and what it answered (its questions
 * included), then the composer. A `prompt` from the URL is sent once, on
 * arrival.
 */
export function BuilderChat({ builder, prompt }: { builder: AutomationBuilder; prompt?: string }) {
  const [text, setText] = useState("");
  const started = useRef(false);
  const building = builder.busy === "build";

  useEffect(() => {
    if (!prompt || started.current || builder.automation) return;
    started.current = true;
    void builder.say(prompt);
  }, [prompt, builder]);

  function submit(value: string) {
    const message = value.trim();
    const min = builder.automation ? MIN_CHANGE : MIN_PROMPT;
    if (message.length < min) {
      toast.error(builder.automation ? "Say what to change." : "Say a little more: what starts it, and what should happen.");
      return;
    }
    setText("");
    void builder.say(message);
  }

  return (
    <div className="flex min-h-[28rem] flex-col gap-4 rounded-[14px] border border-line bg-surface p-4">
      <ol className="grid flex-1 content-start gap-3 overflow-y-auto">
        {!builder.lines.length && !building && (
          <li className="text-sm text-muted">Describe the process: what starts it, and what should happen.</li>
        )}
        {builder.lines.map((entry) => (
          <li
            key={entry.id}
            className={cn(
              "max-w-[90%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-sm",
              entry.role === "user" ? "justify-self-end bg-raised text-ink" : entry.tone === "bad" ? "bg-bad-soft text-bad" : "text-ink",
            )}
          >
            {entry.text}
          </li>
        ))}
        {building && (
          <li className="flex items-center gap-2 text-sm text-muted">
            <Spinner className="size-3.5" />
            Building… this takes up to 20 seconds.
          </li>
        )}
      </ol>
      <TaskComposer
        id="builder-message"
        label={builder.automation ? "Tell it what to change" : "Describe what you want automated"}
        placeholder={builder.automation ? "Change something, or answer its question…" : "When someone pays, email them the onboarding guide…"}
        value={text}
        onChange={setText}
        onSubmit={submit}
        submitLabel={builder.automation ? "Change it" : "Build"}
        submitting={building}
        submitDisabled={Boolean(builder.busy)}
      />
    </div>
  );
}
