"use client";

import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { MailboxList } from "./MailboxList";

type MailboxesModalProps = { onClose: () => void; onAdd: () => void; onChanged: () => void };

/** The mailbox list in a dialog, for the Plugins card's Manage. The agent reads the first unless a task names another. */
export function MailboxesModal({ onClose, onAdd, onChanged }: MailboxesModalProps) {
  return (
    <Modal
      open
      onClose={onClose}
      title="Mailboxes"
      description="Agents read the first one unless a task names another address."
      footer={<Button variant="secondary" onClick={onAdd}>Add mailbox</Button>}
    >
      <MailboxList onChanged={onChanged} />
    </Modal>
  );
}
