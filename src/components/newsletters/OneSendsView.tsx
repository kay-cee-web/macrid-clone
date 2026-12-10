"use client";

import { useState } from "react";
import { Send } from "lucide-react";
import { RecordsSection } from "@/components/records/RecordsSection";
import { Button } from "@/components/ui/Button";
import { MailingEditorModal } from "./MailingEditorModal";
import { MailingHistory } from "./MailingHistory";

/**
 * Records › Campaigns › One-sends (handoff v2): one email to a list, now or
 * scheduled — `POST /mailings` with a `list_id` and no newsletter. Drafts can
 * be edited and deleted; scheduled and sending ones can be cancelled.
 */
export function OneSendsView() {
  const [editing, setEditing] = useState<{ mailingId?: string } | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <RecordsSection
      title="One-sends"
      description="One email to a list, now or later. Every email carries an unsubscribe link."
      action={
        <Button icon={<Send className="size-4" />} onClick={() => setEditing({})}>
          New one-send
        </Button>
      }
    >
      <MailingHistory kind="one_send" newsletters={[]} refreshKey={refreshKey} onEdit={(mailing) => setEditing({ mailingId: mailing.id })} />
      {editing && (
        <MailingEditorModal
          {...editing}
          newsletter={null}
          onClose={() => setEditing(null)}
          onChanged={() => setRefreshKey((n) => n + 1)}
        />
      )}
    </RecordsSection>
  );
}
