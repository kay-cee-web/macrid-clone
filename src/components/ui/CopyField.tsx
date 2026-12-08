"use client";

import { Check, Copy } from "lucide-react";
import { useClipboard } from "@/hooks/useClipboard";
import { cn } from "@/lib/cn";
import { Button } from "./Button";

type CopyFieldProps = {
  /** What's being copied, for the button's name and the toast ("Form link"). */
  label: string;
  value: string;
  /** "line": one truncated line (a URL). "block": a scrolling code box (a script, a snippet). */
  variant?: "line" | "block";
  className?: string;
};

/** A value to paste somewhere else, with Copy beside it. */
export function CopyField({ label, value, variant = "line", className }: CopyFieldProps) {
  const { copied, copy } = useClipboard();
  const button = (
    <Button
      size="sm"
      variant="secondary"
      aria-label={`Copy ${label.toLowerCase()}`}
      icon={copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
      onClick={() => void copy(value, `${label} copied.`)}
      className="shrink-0"
    >
      {copied ? "Copied" : "Copy"}
    </Button>
  );

  if (variant === "block") {
    return (
      <div className={cn("relative rounded-xl border border-line bg-raised", className)}>
        <pre className="max-h-72 overflow-auto p-3 pr-24 font-mono text-xs leading-relaxed text-ink">
          <code>{value}</code>
        </pre>
        <div className="absolute right-2 top-2">{button}</div>
      </div>
    );
  }

  return (
    <div className={cn("flex items-center gap-2 rounded-xl border border-line bg-raised px-3 py-2", className)}>
      <code className="min-w-0 flex-1 truncate font-mono text-xs text-ink">{value}</code>
      {button}
    </div>
  );
}
