import Link from "next/link";
import { ArrowRight, MailPlus, PowerOff } from "lucide-react";
import { buttonStyles } from "@/components/ui/button-styles";
import { INBOX_SETUP_HREF } from "@/data/inbox";
import type { AssistantMailbox } from "@/types/inboxAssistant";

/**
 * One line above the inbox while nothing can arrive in it: no mailbox yet, or
 * the assistant off on every one. Says nothing once a mailbox is on.
 */
export function InboxSetupNotice({ mailboxes }: { mailboxes: AssistantMailbox[] }) {
  if (mailboxes.some((mailbox) => mailbox.settings.enabled)) return null;
  const none = mailboxes.length === 0;
  const Icon = none ? MailPlus : PowerOff;

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-[14px] border border-line bg-surface px-4 py-3">
      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-raised text-muted ring-1 ring-inset ring-line [&_svg]:size-4">
        <Icon aria-hidden />
      </span>
      <p className="min-w-0 flex-1 basis-56 text-sm text-ink">
        {none ? "Connect a mailbox and the assistant sorts every new email." : "The assistant is off, so new mail isn't sorted."}
      </p>
      <Link href={INBOX_SETUP_HREF} className={buttonStyles({ size: "sm", className: "gap-1.5" })}>
        {none ? "Connect a mailbox" : "Switch it on"}
        <ArrowRight className="size-4" aria-hidden />
      </Link>
    </div>
  );
}
