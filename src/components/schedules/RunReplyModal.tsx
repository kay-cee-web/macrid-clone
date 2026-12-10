"use client";

import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { buttonStyles } from "@/components/ui/button-styles";
import { Markdown } from "@/components/ui/Markdown";
import { Modal } from "@/components/ui/Modal";

type RunReplyModalProps = { name: string; reply: string; agentId: string; onClose: () => void };

/** What a routine said when it was run by hand. The same reply is in the agent's chat. */
export function RunReplyModal({ name, reply, agentId, onClose }: RunReplyModalProps) {
  return (
    <Modal
      open
      onClose={onClose}
      title={`${name} ran`}
      description="The same reply is in the agent's chat."
      size="lg"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
          {agentId && (
            <Link href={`/agents/${encodeURIComponent(agentId)}`} className={buttonStyles({ variant: "secondary" })}>
              Open chat
            </Link>
          )}
        </>
      }
    >
      <div className="max-h-[60vh] overflow-y-auto">
        <Markdown>{reply}</Markdown>
      </div>
    </Modal>
  );
}
