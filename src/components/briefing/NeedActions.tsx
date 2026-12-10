"use client";

import { useId, useState, type FormEvent } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { buttonStyles } from "@/components/ui/button-styles";
import { Input } from "@/components/ui/Input";
import type { BriefingAction } from "@/types/briefing";

type NeedActionsProps = {
  actions: BriefingAction[];
  /** The label of the button whose call is running; every button waits while one does. */
  running: string | null;
  onRun: (action: BriefingAction, instruction: string) => void;
};

/**
 * A card's own buttons, in the payload's order. `primary` is the filled one; a
 * `link` is a real link; an `asks: "instruction"` button opens a one-line box
 * first ("make it shorter") and sends that.
 */
export function NeedActions({ actions, running, onRun }: NeedActionsProps) {
  const inputId = useId();
  const [asking, setAsking] = useState<BriefingAction | null>(null);
  const [instruction, setInstruction] = useState("");

  if (asking) {
    const submit = (event: FormEvent) => {
      event.preventDefault();
      if (instruction.trim()) onRun(asking, instruction.trim());
    };
    return (
      <form onSubmit={submit} className="grid gap-2">
        <label htmlFor={inputId} className="text-xs text-muted">
          How should it change?
        </label>
        <Input
          id={inputId}
          autoFocus
          value={instruction}
          onChange={(event) => setInstruction(event.target.value)}
          placeholder="Make it shorter"
          maxLength={500}
          disabled={Boolean(running)}
          className="h-9"
        />
        <div className="flex flex-wrap gap-2">
          <Button type="submit" size="sm" loading={running === asking.label} disabled={!instruction.trim()}>
            {asking.label}
          </Button>
          <Button type="button" variant="ghost" size="sm" disabled={Boolean(running)} onClick={() => setAsking(null)}>
            Cancel
          </Button>
        </div>
      </form>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      {actions.map((action) => {
        const variant = action.primary ? "primary" : "secondary";
        if (action.link) {
          return (
            <Link key={action.label} href={action.link} className={buttonStyles({ variant, size: "sm" })}>
              {action.label}
            </Link>
          );
        }
        return (
          <Button
            key={action.label}
            variant={variant}
            size="sm"
            loading={running === action.label}
            disabled={Boolean(running)}
            onClick={() => (action.asks === "instruction" ? setAsking(action) : onRun(action, ""))}
          >
            {action.label}
          </Button>
        );
      })}
    </div>
  );
}
