"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { CONNECTORS_BY_KEY } from "@/data/connectors";
import { useOAuthPopup } from "@/hooks/useOAuthPopup";
import { useWorkspaceConnections } from "@/hooks/useWorkspaceSetup";
import { extractApiError } from "@/lib/api/errors";
import { refreshSetup } from "@/lib/setup/store";
import { testPaymentConnection } from "@/services/payments";
import { checkWorkToolNow } from "@/services/workTools";
import type { Connections, Connector } from "@/types/connector";
import { ConnectorDialogs, type Dialog } from "./ConnectorDialogs";

type ConnectorFlows = {
  /** Set inside an agent: WhatsApp and Telegram pair in its settings. */
  agentId?: string;
  connections: Connections | null;
  /** The connector whose popup is open or whose test is running. */
  pending: string | null;
  connect: (connector: Connector) => void;
  disconnect: (connector: Connector) => void;
  /** The mailbox list: test or remove one at a time. */
  manageMailboxes: () => void;
  /** SMTP mailboxes or Twilio numbers: list them, remove one, add another. */
  manageSenders: (connector: Connector) => void;
  /** A payment account's webhook and alert settings. */
  alerts: (connector: Connector) => void;
  /** Ask the backend to try a payment account's key again. */
  test: (connector: Connector) => void;
  /** Which list an email platform syncs with. */
  chooseList: (connector: Connector) => void;
  /** Look at a watched work tool now, without waiting for the next poll. */
  check: (connector: Connector) => void;
  /** Any API: the user's own HTTPS APIs, listed, added and tested in a dialog. */
  manageApis: () => void;
};

const ConnectorFlowsContext = createContext<ConnectorFlows | null>(null);

/** Null outside a provider, where a connector's status shows without its buttons. */
export const useConnectorFlows = () => useContext(ConnectorFlowsContext);

/** `agentId`: the open agent, for its chat channels (Plugins inside an agent). */
type ProviderProps = { connections: Connections | null; onChanged: () => void; agentId?: string; children: ReactNode };

/**
 * Connecting and disconnecting in one place: the OAuth popup, the key forms and
 * the "are you sure?". Plugins wraps its catalogue in it; idea cards use
 * `WorkspaceConnectorFlows`. It holds the dialogs, so mount it once per page.
 */
export function ConnectorFlowsProvider({ connections, onChanged, agentId, children }: ProviderProps) {
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [testing, setTesting] = useState<string | null>(null);
  const source = connections?.source ?? "connectors";

  const oauth = useOAuthPopup(({ key, ok, message }) => {
    const name = CONNECTORS_BY_KEY[key]?.name ?? "The connection";
    if (ok) toast.success(message || `${name} connected.`);
    else if (message) toast.error(message);
    // The popup may have finished even if it closed without a message.
    onChanged();
  });

  const flows: ConnectorFlows = {
    connections,
    agentId,
    pending: oauth.pending ?? testing,
    // OAuth opens its popup synchronously, inside the click, so blockers allow it.
    connect: (connector) => {
      // Nothing to call yet. Say only that, not why — we'd be guessing at the
      // backend's state, and that guess belongs in a message to them, not here.
      if (connector.auth === "planned") toast.message(`${connector.name} is a work in progress.`);
      else if (connector.auth === "oauth") void oauth.connect(connector);
      else if (connector.store === "mailboxes") setDialog({ kind: "mailbox" });
      else if (connector.store === "work_tools") setDialog({ kind: "work", connector });
      else setDialog({ kind: connector.store === "payments" ? "payment" : "key", connector });
    },
    disconnect: (connector) => setDialog({ kind: "disconnect", connector }),
    manageMailboxes: () => setDialog({ kind: "mailboxes" }),
    manageSenders: (connector) => setDialog({ kind: "senders", connector }),
    alerts: (connector) => setDialog({ kind: "alerts", connector }),
    chooseList: (connector) => setDialog({ kind: "list", connector }),
    test: (connector) => run(connector, testPaymentConnection, `${connector.name} didn't answer`),
    check: (connector) => run(connector, checkWorkToolNow, `Could not check ${connector.name}`),
    manageApis: () => setDialog({ kind: "apis" }),
  };

  /** One row's own route, by record id, with the card spinning while it runs. */
  async function run(connector: Connector, call: (id: string, name: string) => Promise<string>, fallback: string) {
    const id = connections?.state[connector.key]?.recordId ?? null;
    if (!id) return;
    setTesting(connector.key);
    try {
      toast.success(await call(id, connector.name));
    } catch (err) {
      toast.error(extractApiError(err, fallback));
    } finally {
      setTesting(null);
      onChanged();
    }
  }

  return (
    <ConnectorFlowsContext.Provider value={flows}>
      {children}
      {dialog && (
        <ConnectorDialogs
          dialog={dialog}
          connections={connections}
          source={source}
          setDialog={setDialog}
          onChanged={onChanged}
        />
      )}
    </ConnectorFlowsContext.Provider>
  );
}

/**
 * For idea and role cards: the workspace's shared connections, read again after
 * every change. `onChanged` runs after that, for anything else the connection
 * decides (a role card's `missing`).
 */
export function WorkspaceConnectorFlows({ children, onChanged }: { children: ReactNode; onChanged?: () => void }) {
  const connections = useWorkspaceConnections();
  const changed = () => {
    void refreshSetup();
    onChanged?.();
  };
  return (
    <ConnectorFlowsProvider connections={connections} onChanged={changed}>
      {children}
    </ConnectorFlowsProvider>
  );
}
