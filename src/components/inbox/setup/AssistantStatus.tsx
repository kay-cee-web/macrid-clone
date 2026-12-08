"use client";

import { useState } from "react";
import { RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Pill } from "@/components/ui/Pill";
import { Switch } from "@/components/ui/Switch";
import { extractApiError } from "@/lib/api/errors";
import { timeAgo } from "@/lib/format";
import { runInboxAssistant } from "@/services/inboxAssistant";
import type { AssistantMailbox } from "@/types/inboxAssistant";

type AssistantStatusProps = {
  mailbox: AssistantMailbox;
  /** The switch is mid-save. */
  switching: boolean;
  onToggle: (on: boolean) => void;
};

/** The mailbox, its on/off switch, when it last looked, and what went wrong. */
export function AssistantStatus({ mailbox, switching, onToggle }: AssistantStatusProps) {
  const [checking, setChecking] = useState(false);
  const on = mailbox.settings.enabled;
  const checked = mailbox.lastRunAt ? `Checked ${timeAgo(mailbox.lastRunAt)}` : "Not checked yet";

  async function checkNow() {
    setChecking(true);
    try {
      toast.success(await runInboxAssistant(mailbox.id));
      console.log("📡 Inbox check started", { mailboxId: mailbox.id });
    } catch (err) {
      toast.error(extractApiError(err, "Could not check the mailbox"));
    } finally {
      setChecking(false);
    }
  }

  return (
    <section aria-label="Assistant" className="grid gap-3 rounded-[14px] border border-line bg-surface p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <Switch
          id={`assistant-on-${mailbox.id}`}
          label={`Inbox assistant for ${mailbox.email}`}
          checked={on}
          disabled={switching}
          onChange={onToggle}
        />
        <div className="grid min-w-0 flex-1 basis-56 gap-0.5">
          <span className="truncate text-sm font-medium text-ink">{mailbox.email}</span>
          <span className="text-xs text-muted">
            {on ? "Sorts and answers every new email · 1 token each" : "Off: new mail isn't touched"}
          </span>
        </div>
        <span className="flex flex-wrap items-center gap-2">
          {mailbox.provider && <Pill>{mailbox.provider}</Pill>}
          <span className="font-mono text-xs text-faint">{checked}</span>
        </span>
        <Button
          variant="secondary"
          size="sm"
          loading={checking}
          disabled={!on}
          title={on ? undefined : "Switch it on first"}
          icon={<RefreshCw className="size-3.5" />}
          onClick={() => void checkNow()}
        >
          Check now
        </Button>
      </div>
      {mailbox.lastError && <p className="text-sm text-bad">{mailbox.lastError}</p>}
    </section>
  );
}
