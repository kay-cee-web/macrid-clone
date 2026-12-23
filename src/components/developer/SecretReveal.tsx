"use client";

import { useState, type ReactNode } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { CopyField } from "@/components/ui/CopyField";

type SecretRevealProps = {
  /** What's being revealed, for the Copy button ("API key", "Signing secret"). */
  secretLabel: string;
  secret: string;
  /** The "shown only once" warning line. */
  note: string;
  onDone: () => void;
  doneLabel?: string;
  /** Extra content under the secret (a sample request, a Send test button). */
  children?: ReactNode;
};

/**
 * The one-time reveal of a secret the server never shows again: the value with
 * Copy, a warning, and a Done gated behind "I've saved this", so it can't be
 * dismissed before the owner keeps it. Shared by API keys and webhook secrets.
 */
export function SecretReveal({ secretLabel, secret, note, onDone, doneLabel = "Done", children }: SecretRevealProps) {
  const [saved, setSaved] = useState(false);

  return (
    <div className="grid gap-4">
      <CopyField label={secretLabel} value={secret} variant="block" />
      <Alert tone="warn">{note}</Alert>
      {children}
      <Checkbox
        id="secret-saved"
        checked={saved}
        onChange={(event) => setSaved(event.target.checked)}
        label={`I've saved this ${secretLabel.toLowerCase()} somewhere safe.`}
      />
      <div className="flex justify-end">
        <Button disabled={!saved} onClick={onDone}>
          {doneLabel}
        </Button>
      </div>
    </div>
  );
}
