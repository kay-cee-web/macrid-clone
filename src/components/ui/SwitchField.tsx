"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Switch } from "./Switch";

type SwitchFieldProps = {
  id: string;
  label: string;
  hint?: ReactNode;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
};

/** A labelled on/off line for forms: the label and a quiet hint on the left, the switch on the right. */
export function SwitchField({ id, label, hint, checked, onChange, disabled, className }: SwitchFieldProps) {
  return (
    <div className={cn("flex items-start justify-between gap-4", className)}>
      <label htmlFor={id} className="grid gap-0.5">
        <span className="text-sm font-medium text-ink">{label}</span>
        {hint && <span className="text-xs text-muted">{hint}</span>}
      </label>
      <Switch id={id} label={label} checked={checked} onChange={onChange} disabled={disabled} className="mt-0.5" />
    </div>
  );
}
