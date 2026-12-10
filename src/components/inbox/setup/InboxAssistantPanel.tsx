"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CircleAlert, MailPlus, Plus } from "lucide-react";
import { PanelHeading } from "@/components/app/SettingsPanels";
import { MailboxModal } from "@/components/plugins/MailboxModal";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { FilterChips } from "@/components/ui/FilterChips";
import { Skeleton } from "@/components/ui/Skeleton";
import { inboxSetupHref } from "@/data/inbox";
import { useAsync } from "@/hooks/useAsync";
import { fetchInboxAssistant } from "@/services/inboxAssistant";
import type { AssistantMailbox } from "@/types/inboxAssistant";
import { AssistantPanel } from "./AssistantPanel";

/**
 * Settings → Inbox assistant (handoff v2, 2026-12-09): one form per connected
 * mailbox, picked with `?mailbox=`. It sorts new mail, labels it, saves reply
 * drafts and sends on its own only where the user says; waiting emails show in
 * Briefing. A mailbox can be connected from here, since it has nothing to do
 * without one.
 */
export function InboxAssistantPanel() {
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
    <div className="grid content-start gap-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <PanelHeading title="Inbox assistant" description="Sorts new email, drafts replies and sends only where you say. Waiting emails show in Briefing." />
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
