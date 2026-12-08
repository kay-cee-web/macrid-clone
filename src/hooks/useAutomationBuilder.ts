"use client";

import { useState } from "react";
import { toast } from "sonner";
import { extractApiError } from "@/lib/api/errors";
import { draftAutomation, reviseAutomation, setAutomationActive, testAutomation } from "@/services/autopilot";
import type { Automation, RunDetail } from "@/types/autopilot";

export type BuilderLine = { id: number; role: "user" | "assistant"; text: string; tone?: "bad" };

let lineId = 0;
const line = (role: BuilderLine["role"], text: string, tone?: "bad"): BuilderLine => ({ id: (lineId += 1), role, text, tone });

/** What the builder says after a build: its questions when it has any, otherwise where things stand. */
function replyFor(automation: Automation | null, questions: string[], revised: boolean): string {
  if (questions.length) return questions.join("\n");
  if (!automation) return "I couldn't build that. Try describing it another way.";
  return revised ? `Updated (version ${automation.version}). Test it, or tell me what else to change.` : "Here's the plan. Test it, or tell me what to change.";
}

/**
 * The builder's conversation (handoff 2026-12-07): the first message drafts,
 * every later one revises the same automation. Each takes 5–20 seconds and
 * costs 10 tokens, so nothing retries on its own. Testing is free and sends
 * nothing; turning on never happens as a side effect of a build.
 */
export function useAutomationBuilder(initial: Automation | null) {
  const [automation, setAutomation] = useState(initial);
  const [lines, setLines] = useState<BuilderLine[]>(() =>
    initial ? [line("assistant", `This is "${initial.name}". Test it, change it, or turn it on.`)] : [],
  );
  const [busy, setBusy] = useState<"" | "build" | "test" | "activate">("");
  const [test, setTest] = useState<RunDetail | null>(null);
  const [live, setLive] = useState<Automation | null>(null);
  const add = (next: BuilderLine) => setLines((current) => [...current, next]);

  async function say(text: string) {
    add(line("user", text));
    setBusy("build");
    try {
      const result = automation ? await reviseAutomation(automation.id, text) : await draftAutomation(text);
      console.log("✅ Automation built", { id: result.automation?.id, questions: result.questions.length });
      if (result.automation) {
        setAutomation(result.automation);
        setTest(null);
      }
      add(line("assistant", replyFor(result.automation, result.questions, Boolean(automation))));
    } catch (err) {
      const message = extractApiError(err, "Could not build the automation");
      console.error("❌ Automation build failed", err);
      add(line("assistant", message, "bad"));
    } finally {
      setBusy("");
    }
  }

  async function runTest() {
    if (!automation) return;
    setBusy("test");
    try {
      setTest(await testAutomation(automation.id));
    } catch (err) {
      toast.error(extractApiError(err, "Could not test the automation"));
    } finally {
      setBusy("");
    }
  }

  /** Resolves to the automation once it's on, or null when it isn't. */
  async function turnOn(): Promise<Automation | null> {
    if (!automation) return null;
    setBusy("activate");
    try {
      const result = await setAutomationActive(automation.id, true);
      const on = result.automation ?? { ...automation, status: "active" };
      console.log("✅ Automation on", { id: on.id });
      toast.success(result.message);
      setAutomation(on);
      setLive(on);
      return on;
    } catch (err) {
      toast.error(extractApiError(err, "Could not turn it on"));
      return null;
    } finally {
      setBusy("");
    }
  }

  return { automation, lines, busy, test, live, say, runTest, turnOn };
}

export type AutomationBuilder = ReturnType<typeof useAutomationBuilder>;
