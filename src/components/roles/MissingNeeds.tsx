"use client";

import Link from "next/link";
import { useConnectorFlows } from "@/components/plugins/ConnectorFlows";
import { Button } from "@/components/ui/Button";
import { buttonStyles } from "@/components/ui/button-styles";
import { CONNECTORS_BY_KEY } from "@/data/connectors";
import { NEEDS, missingNeeds } from "@/data/roles";

type FixProps = { need: string; compact?: boolean };

/**
 * The button that fixes one missing need: the connector's own flow in place
 * (the apps' sign-in popup, the mailbox form) — so it needs a
 * `ConnectorFlowsProvider` above it — or a link to where it's connected
 * (payments). Null for a need we don't know.
 */
export function NeedFix({ need, compact }: FixProps) {
  const flows = useConnectorFlows();
  const info = NEEDS[need];
  if (!info) return null;
  const connector = info.connector ? CONNECTORS_BY_KEY[info.connector] : undefined;
  const size = compact ? "sm" : "md";

  if (connector) {
    // Disabled until the connections are read: connecting blind could add a duplicate.
    return (
      <Button
        size={size}
        variant="secondary"
        loading={flows?.pending === connector.key}
        disabled={!flows?.connections}
        onClick={() => flows?.connect(connector)}
      >
        {info.action}
      </Button>
    );
  }
  if (info.href) {
    return (
      <Link href={info.href} className={buttonStyles({ variant: "secondary", size })}>
        {info.action}
      </Link>
    );
  }
  return null;
}

/**
 * What a role can't work without yet, in amber, each with its fix. When the
 * backend names something this doesn't recognise, its own line shows instead.
 */
export function MissingNeeds({ needs, missing }: { needs: string[]; missing: string[] }) {
  if (!missing.length) return null;
  const known = missingNeeds(needs, missing).filter((need) => NEEDS[need]);

  return (
    <div className="grid gap-2">
      {known.length
        ? known.map((need) => (
            <div key={need} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-warn-soft px-2.5 py-1.5">
              <span className="text-xs text-warn">Needs {NEEDS[need].label.replace(/^A /, "a ")}</span>
              <NeedFix need={need} compact />
            </div>
          ))
        : missing.map((line) => (
            <p key={line} className="rounded-lg bg-warn-soft px-2.5 py-1.5 text-xs text-warn">
              {line}
            </p>
          ))}
    </div>
  );
}
