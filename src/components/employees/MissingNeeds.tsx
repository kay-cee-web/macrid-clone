import Link from "next/link";
import { buttonStyles } from "@/components/ui/button-styles";
import { NEEDS, missingNeeds } from "@/data/employees";

/**
 * What a role can't work without yet, in amber, each with a button to where
 * it's connected. When the backend names something this doesn't recognise,
 * its own line shows instead.
 */
export function MissingNeeds({ needs, missing }: { needs: string[]; missing: string[] }) {
  if (!missing.length) return null;
  const known = missingNeeds(needs, missing);

  return (
    <div className="relative z-10 grid gap-2">
      {known.length ? (
        known.map((need) => (
          <div key={need} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-warn-soft px-2.5 py-1.5">
            <span className="text-xs text-warn">Needs {NEEDS[need].label.toLowerCase()}</span>
            <Link href={NEEDS[need].href} className={buttonStyles({ variant: "secondary", size: "sm", className: "h-7" })}>
              {NEEDS[need].action}
            </Link>
          </div>
        ))
      ) : (
        missing.map((line) => (
          <p key={line} className="rounded-lg bg-warn-soft px-2.5 py-1.5 text-xs text-warn">{line}</p>
        ))
      )}
    </div>
  );
}
