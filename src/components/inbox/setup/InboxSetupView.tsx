"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, CircleAlert, MailPlus, Plus } from "lucide-react";
import { MailboxModal } from "@/components/plugins/MailboxModal";
import { Button } from "@/components/ui/Button";
import { buttonStyles } from "@/components/ui/button-styles";
import { EmptyState } from "@/components/ui/EmptyState";
import { FilterChips } from "@/components/ui/FilterChips";
import { Skeleton } from "@/components/ui/Skeleton";
import { INBOX_HREF, inboxSetupHref } from "@/data/inbox";
import { useAsync } from "@/hooks/useAsync";
import { fetchInboxAssistant } from "@/services/inboxAssistant";
import type { AssistantMailbox } from "@/types/inboxAssistant";
import { AssistantPanel } from "./AssistantPanel";

/**
 * Autopilot → Inbox → Assistant settings (handoff 2026-12-07): one form per
 * connected mailbox, picked with `?mailbox=`. A mailbox can be connected from
 * here, since the assistant has nothing to do without one.
 */
export function InboxSetupView() {
  const router = useRouter();
  const params = useSearchParams();
  const config = useAsync(fetchInboxAssistant, [], "Could not load the inbox assistant");
  /** Mailboxes as last saved, ahead of the list read on arrival. */
  const [saved, setSaved] = useState<Record<string, AssistantMailbox>>({});
  const [connecting, setConnecting] = useState(false);

  const mailboxes = (config.data?.mailboxes ?? []).map((mailbox) => saved[mailbox.id] ?? mailbox);
  const selected = mailboxes.find((mailbox) => mailbox.id === params.get("mailbox")) ?? mailboxes[0];

  const reload = () => {
    setSaved({});
    config.reload();
  };

  return (
    <div className="mx-auto grid w-full max-w-5xl content-start gap-6 px-4 pb-16 pt-6 sm:px-6">
      <Link href={INBOX_HREF} className={buttonStyles({ variant: "ghost", size: "sm", className: "-ml-2 w-fit gap-1.5" })}>
        <ArrowLeft className="size-4" aria-hidden />
        Inbox
      </Link>
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-sans text-2xl font-normal tracking-normal text-ink">Inbox assistant</h1>
        {mailboxes.length > 0 && (
          <Button variant="secondary" size="sm" icon={<Plus className="size-4" />} onClick={() => setConnecting(true)}>
            Add mailbox
          </Button>
        )}
      </header>

      {mailboxes.length > 1 && selected && (
        <FilterChips
          label="Mailbox"
          variant="outline"
          value={selected.id}
          items={mailboxes.map((mailbox) => ({ value: mailbox.id, label: mailbox.email }))}
          onChange={(id) => router.replace(inboxSetupHref(id), { scroll: false })}
        />
      )}

      {config.status === "error" && !config.data ? (
        <EmptyState
          tone="bad"
          icon={<CircleAlert />}
          title="Couldn't load the inbox assistant"
          description={config.error}
          action={<Button variant="secondary" size="sm" onClick={config.reload}>Try again</Button>}
        />
      ) : !config.data ? (
        <div className="grid gap-6">
          <Skeleton className="h-20 rounded-[14px]" />
          <Skeleton className="h-72 rounded-[14px]" />
        </div>
      ) : !selected ? (
        <EmptyState
          icon={<MailPlus />}
          title="Connect a mailbox"
          description="Gmail, Outlook, Yahoo, Zoho or any IMAP server, with an app password."
          action={<Button size="sm" onClick={() => setConnecting(true)}>Connect a mailbox</Button>}
        />
      ) : (
        <AssistantPanel
          key={selected.id}
          mailbox={selected}
          tones={config.data.tones}
          onSaved={(mailbox) => setSaved((current) => ({ ...current, [mailbox.id]: mailbox }))}
        />
      )}

      {connecting && <MailboxModal onClose={() => setConnecting(false)} onConnected={reload} />}
    </div>
  );
}
