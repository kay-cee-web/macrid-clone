import { Check } from "lucide-react";

/**
 * The three ✓ results on a cover tile — what the user gets from a workflow or
 * a role — shared by `IdeaCover` and `RoleCard` so both tiles read the same.
 */
export function CoverOutcomes({ outcomes }: { outcomes: readonly string[] }) {
  return (
    <ul className="grid gap-0.5">
      {outcomes.map((outcome) => (
        <li key={outcome} className="flex min-w-0 items-center gap-1.5 text-xs text-night-ink/85">
          <Check aria-hidden className="size-3.5 shrink-0 text-good" />
          <span className="truncate">{outcome}</span>
        </li>
      ))}
    </ul>
  );
}
