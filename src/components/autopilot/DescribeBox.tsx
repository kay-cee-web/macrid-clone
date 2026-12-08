"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { TaskComposer } from "@/components/agents/TaskComposer";
import { NEW_AUTOMATION_HREF } from "@/data/autopilot";

/** The draft route wants a prompt of at least 10 characters (probed 2026-12-08). */
export const MIN_PROMPT = 10;

export const builderWithPrompt = (prompt: string) => `${NEW_AUTOMATION_HREF}?prompt=${encodeURIComponent(prompt)}`;

/**
 * "Describe what you want automated" (with dictation): Build opens the builder
 * with the text already sent.
 */
export function DescribeBox() {
  const router = useRouter();
  const [text, setText] = useState("");

  return (
    <TaskComposer
      id="describe-automation"
      label="Describe what you want automated"
      placeholder="Describe what you want automated: when something happens, what should happen next?"
      value={text}
      onChange={setText}
      submitLabel="Build"
      onSubmit={(value) => {
        const prompt = value.trim();
        if (prompt.length < MIN_PROMPT) {
          toast.error("Say a little more: what starts it, and what should happen.");
          return;
        }
        router.push(builderWithPrompt(prompt));
      }}
    />
  );
}
