"use client";

import { useState, type FormEvent } from "react";
import { Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { extractApiError } from "@/lib/api/errors";
import { redraftInboxReply } from "@/services/inbox";

type RewriteFormProps = {
  emailId: string;
  /** No draft yet: the same call writes the first one. */
  hasDraft: boolean;
  disabled?: boolean;
  onBusy: (busy: boolean) => void;
  onRewritten: () => void;
};

/**
 * "Shorter", "offer a call Tuesday": one instruction, one AI call. It takes up
 * to a minute and costs tokens, so the button stays disabled throughout and a
 * failure is never retried on its own.
 */
export function RewriteForm({ emailId, hasDraft, disabled, onBusy, onRewritten }: RewriteFormProps) {
  const [instruction, setInstruction] = useState("");
  const [working, setWorking] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const text = instruction.trim() || (hasDraft ? "" : "Write a reply");
    if (!text) return;
    setWorking(true);
    onBusy(true);
    try {
      await redraftInboxReply(emailId, text);
      console.log("✅ Inbox reply rewritten", { emailId });
      setInstruction("");
      onRewritten();
    } catch (err) {
      console.error("❌ Inbox rewrite failed", err);
      toast.error(extractApiError(err, "Could not rewrite the reply"));
    } finally {
      setWorking(false);
      onBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-wrap items-center gap-2">
      <label htmlFor="inbox-rewrite" className="sr-only">
        How should the reply change?
      </label>
      <Input
        id="inbox-rewrite"
        value={instruction}
        onChange={(event) => setInstruction(event.target.value)}
        placeholder={hasDraft ? "Shorter, warmer, offer a call Tuesday…" : "What should the reply say?"}
        disabled={working || disabled}
        className="h-9 min-w-0 flex-1 basis-60"
      />
      <Button
        type="submit"
        variant="secondary"
        size="md"
        loading={working}
        disabled={disabled || (hasDraft && !instruction.trim())}
        icon={<Sparkles className="size-4" />}
      >
        {working ? "Writing…" : hasDraft ? "Rewrite" : "Write a reply"}
      </Button>
    </form>
  );
}
