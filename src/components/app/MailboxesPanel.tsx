"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { MailboxList } from "@/components/plugins/MailboxList";
import { MailboxModal } from "@/components/plugins/MailboxModal";
import { Button } from "@/components/ui/Button";
import { refreshSetup } from "@/lib/setup/store";
import { PanelHeading } from "./SettingsPanels";

/**
 * Settings › Mailboxes (handoff v2): the inboxes agents read and the inbox
 * assistant sorts, each with its "Assistant on" tag, Test and Remove. Adding
 * one is the same form as on Plugins, with SMTP fields for Other (IMAP).
 */
export function MailboxesPanel() {
  const [adding, setAdding] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const changed = () => {
    setRefreshKey((n) => n + 1);
    // Idea cards and chat read connector status from the shared setup.
    void refreshSetup();
  };

  return (
    <div className="grid content-start gap-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <PanelHeading
          title="Mailboxes"
          description="The inboxes your agents read and the inbox assistant sorts. Gmail, Outlook, Yahoo, Zoho or any IMAP server, with an app password."
        />
        <Button variant="secondary" size="sm" icon={<Plus className="size-4" />} onClick={() => setAdding(true)}>
          Add mailbox
        </Button>
      </header>
      <MailboxList refreshKey={refreshKey} onChanged={changed} />
      {adding && <MailboxModal onClose={() => setAdding(false)} onConnected={changed} />}
    </div>
  );
}
