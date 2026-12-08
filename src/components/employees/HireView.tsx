"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CircleAlert } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { buttonStyles } from "@/components/ui/button-styles";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { EMPLOYEES_HREF } from "@/data/employees";
import { useAsync } from "@/hooks/useAsync";
import { fetchRoles } from "@/services/employees";
import type { EmployeeRole } from "@/types/employee";
import { HireModal } from "./HireModal";
import { RoleCard } from "./RoleCard";

/** Roles grouped by `group` in the order they arrive (the API's, not a table of ours). */
function byGroup(roles: EmployeeRole[]): [string, EmployeeRole[]][] {
  const groups = new Map<string, EmployeeRole[]>();
  for (const role of roles) groups.set(role.group, [...(groups.get(role.group) ?? []), role]);
  // "Custom" (Anything else) always closes the grid.
  return [...groups].sort(([a], [b]) => Number(a === "Custom") - Number(b === "Custom"));
}

/** Autopilot → Employees → Hire (handoff 2026-12-07): every role the API offers, grouped. */
export function HireView() {
  const roles = useAsync(fetchRoles, [], "Could not load the roles");
  const [hiring, setHiring] = useState<EmployeeRole | null>(null);

  return (
    <div className="mx-auto grid w-full max-w-400 content-start gap-8 px-4 pb-16 pt-6 sm:px-6 xl:px-10">
      <Link href={EMPLOYEES_HREF} className={buttonStyles({ variant: "ghost", size: "sm", className: "-ml-2 w-fit gap-1.5" })}>
        <ArrowLeft className="size-4" aria-hidden />
        Employees
      </Link>
      <header className="grid gap-1">
        <h1 className="font-sans text-2xl font-normal tracking-normal text-ink">Hire an AI employee</h1>
        <p className="text-sm text-muted">They work shifts on a schedule and report to you after each one.</p>
      </header>

      {roles.status === "error" ? (
        <EmptyState tone="bad" icon={<CircleAlert />} title="Couldn't load the roles" description={roles.error}
          action={<Button variant="secondary" size="sm" onClick={roles.reload}>Try again</Button>} />
      ) : !roles.data ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{[0, 1, 2, 3, 4, 5].map((n) => <Skeleton key={n} className="h-56 rounded-[14px]" />)}</div>
      ) : (
        byGroup(roles.data).map(([group, list]) => (
          <section key={group} className="grid gap-3">
            <h2 className="text-sm font-medium text-muted">{group}</h2>
            <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {list.map((role) => <RoleCard key={role.role} role={role} onHire={() => setHiring(role)} />)}
            </ul>
          </section>
        ))
      )}

      {hiring && <HireModal role={hiring} onClose={() => setHiring(null)} />}
    </div>
  );
}
