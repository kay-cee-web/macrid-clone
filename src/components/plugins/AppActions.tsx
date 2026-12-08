"use client";

import { Button } from "@/components/ui/Button";
import type { Connector } from "@/types/connector";
import { useConnectorFlows } from "./ConnectorFlows";

/**
 * Creativeklux, Woxelo or Ebunode. Off: Connect (one click, through the app's
 * consent page) and a quiet "Use an API key instead". On: Test and Disconnect,
 * with Reconnect first when the app reported an error. `compact` (an idea
 * card's popover) leaves the key route to the full card.
 */
export function AppActions({ connector, compact = false }: { connector: Connector; compact?: boolean }) {
  const flows = useConnectorFlows();
  if (!flows) return null;
  const status = flows.connections?.state[connector.key]?.status;
  const busy = flows.pending === connector.key;

  if (status === "connected" || status === "attention") {
    const broken = status === "attention";
    return (
      <>
        {broken && (
          <Button size="sm" loading={busy} onClick={() => flows.connect(connector)}>
            Reconnect
          </Button>
        )}
        <Button variant={broken ? "ghost" : "secondary"} size="sm" loading={busy && !broken} onClick={() => flows.test(connector)}>
          Test
        </Button>
        <Button variant="ghost" size="sm" onClick={() => flows.disconnect(connector)}>
          Disconnect
        </Button>
      </>
    );
  }

  return (
    <>
      <Button size="sm" loading={busy} onClick={() => flows.connect(connector)}>
        Connect
      </Button>
      {!compact && (
        <button
          type="button"
          onClick={() => flows.enterKey(connector)}
          className="text-xs text-muted underline-offset-2 transition-colors hover:text-ink hover:underline"
        >
          Use an API key instead
        </button>
      )}
    </>
  );
}
