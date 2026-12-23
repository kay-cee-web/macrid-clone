"use client";

import { useRef, useState } from "react";
import { Pencil } from "lucide-react";
import { toast } from "sonner";
import { updateAgent } from "@/lib/agents/actions";
import { extractApiError } from "@/lib/api/errors";
import type { Agent } from "@/types/agent";

/**
 * The agent's name in the workspace header, renamed in place: click it, type,
 * then Enter or click away to save; Escape cancels. `updateAgent` shows the new
 * name at once and puts the old one back if the save fails, so only a failure
 * is toasted — the name itself is the confirmation.
 */
export function AgentNameField({ agent }: { agent: Agent }) {
  const [draft, setDraft] = useState<string | null>(null);
  // Enter and the blur that follows both end the edit; this lets only the first one count.
  const editing = useRef(false);

  const start = () => {
    editing.current = true;
    setDraft(agent.name);
  };

  const finish = (commit: boolean) => {
    if (!editing.current) return;
    editing.current = false;
    const name = (draft ?? "").trim();
    setDraft(null);
    if (!commit || !name || name === agent.name) return;
    updateAgent(agent.id, { name }).catch((err: unknown) => {
      console.error("❌ Renaming the agent failed", err);
      toast.error(extractApiError(err, "Could not rename the agent"));
    });
  };

  if (draft !== null) {
    return (
      <input
        autoFocus
        aria-label="Agent name"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onFocus={(event) => event.target.select()}
        onBlur={() => finish(true)}
        onKeyDown={(event) => {
          if (event.key === "Enter") finish(true);
          if (event.key === "Escape") finish(false);
        }}
        className="h-8 w-full min-w-0 max-w-72 rounded-md border border-accent bg-surface px-2 font-sans text-base font-semibold text-ink outline-none ring-3 ring-accent-soft"
      />
    );
  }

  return (
    <h1 className="min-w-0 font-sans text-base font-semibold tracking-normal">
      <button
        type="button"
        onClick={start}
        title="Rename"
        className="group/name -mx-1.5 flex max-w-full items-center gap-1.5 rounded-md px-1.5 py-0.5 transition-colors hover:bg-raised"
      >
        <span className="truncate">{agent.name}</span>
        <Pencil
          aria-hidden
          className="size-3.5 shrink-0 text-faint transition-opacity can-hover:opacity-0 can-hover:group-hover/name:opacity-100 can-hover:group-focus-visible/name:opacity-100"
        />
      </button>
    </h1>
  );
}
