"use client";

import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { buttonStyles } from "@/components/ui/button-styles";
import { macridAppLink } from "@/lib/config";
import type { Connector } from "@/types/connector";
import { useConnectorFlows } from "./ConnectorFlows";
import { EmailPlatformActions } from "./EmailPlatformActions";
import { PaymentActions } from "./PaymentActions";
import { WorkToolActions } from "./WorkToolActions";

function ManageLink({ connector, children, variant = "ghost" }: {
  connector: Connector;
  children: string;
  variant?: "ghost" | "secondary" | "primary";
}) {
  return (
    <a
      href={macridAppLink(connector.manageHref ?? "/")}
      target="_blank"
      rel="noreferrer"
      className={buttonStyles({ variant: variant === "primary" ? undefined : variant, size: "sm" })}
    >
      {children}
      <ExternalLink className="size-3.5" />
    </a>
  );
}


/**
 * A connector's buttons, the same on its Plugins card and in an idea card's
 * logo popover: Connect (Add key, Add sender) while it's off, Reconnect when it
 * needs attention, Disconnect once it's on. WhatsApp Business and Facebook are
 * set up in the Macrid app, so they link there; an agent's chat channels pair
 * in its settings. `compact` (the popover) leaves out a sender's extras.
 */
export function ConnectorActions({ connector, compact = false }: { connector: Connector; compact?: boolean }) {
  const flows = useConnectorFlows();
  // Until the status is known, offer nothing: a second "Add key" would POST a duplicate row.
  if (!flows?.connections) return null;

  const status = flows.connections.state[connector.key]?.status;
  const connected = status === "connected";
  const broken = status === "attention";
  // Senders and mailboxes can be several: add more here, and manage them in a dialog.
  const mailboxes = connector.store === "mailboxes";
  const multiple = mailboxes || connector.store === "mail_accounts" || connector.store === "sms_senders";

  if (connector.auth === "channel") {
    if (!flows.agentId || !connector.channel) return null;
    return (
      <Link
        href={`/agents/${flows.agentId}/settings?section=channels&channel=${connector.channel}`}
        className={buttonStyles({ variant: connected ? "secondary" : undefined, size: "sm" })}
      >
        {connected ? "Manage" : "Connect"}
      </Link>
    );
  }

  // Any API isn't one connection: its button opens the list, whatever the count.
  if (connector.auth === "custom_api") {
    return (
      <Button size="sm" variant={connected ? "secondary" : "primary"} onClick={flows.manageApis}>
        {connected ? "Manage APIs" : "Add an API"}
      </Button>
    );
  }

  if (connector.auth === "external") {
    return connected ? (
      <ManageLink connector={connector} variant="secondary">Manage in Dexisphere</ManageLink>
    ) : (
      <ManageLink connector={connector} variant="primary">Connect</ManageLink>
    );
  }

  if (connected || broken) {
    if (connector.store === "payments") return <PaymentActions connector={connector} />;
    // "Needs attention" here usually means no list chosen yet, not a broken key,
    // so it offers the picker rather than Reconnect.
    if (connector.store === "email_platforms") return <EmailPlatformActions connector={connector} />;
    if (connector.store === "work_tools") return <WorkToolActions connector={connector} />;
  }

  if (!connected && !broken) {
    return (
      <Button size="sm" loading={flows.pending === connector.key} onClick={() => flows.connect(connector)}>
        {mailboxes ? "Add mailbox" : multiple ? "Add sender" : connector.auth === "api_key" && connector.store !== "payments" ? "Add key" : "Connect"}
      </Button>
    );
  }

  return (
    <>
      {broken &&
        (mailboxes ? (
          <Button size="sm" onClick={flows.manageMailboxes}>Fix mailbox</Button>
        ) : (
          <Button size="sm" loading={flows.pending === connector.key} onClick={() => flows.connect(connector)}>
            Reconnect
          </Button>
        ))}
      <Button variant={broken ? "ghost" : "secondary"} size="sm" onClick={() => flows.disconnect(connector)}>
        Disconnect
      </Button>
      {multiple && !compact && connected && (
        <>
          <Button variant="ghost" size="sm" onClick={() => flows.connect(connector)}>
            Add another
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => (mailboxes ? flows.manageMailboxes() : flows.manageSenders(connector))}
          >
            Manage
          </Button>
        </>
      )}
    </>
  );
}
