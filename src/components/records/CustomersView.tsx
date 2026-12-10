"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ClipboardList } from "lucide-react";
import { buttonStyles } from "@/components/ui/button-styles";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { FORMS_HREF } from "@/data/campaigns";
import { FromFormsView } from "./FromFormsView";
import { LeadsView } from "./LeadsView";

type View = "all" | "forms";

/**
 * Records › Customers (handoff v2): every customer, or `?view=forms` for the
 * ones forms brought in, scored and with their answers. The Forms button opens
 * the forms manager.
 */
export function CustomersView() {
  const router = useRouter();
  const pathname = usePathname();
  const view: View = useSearchParams().get("view") === "forms" ? "forms" : "all";

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedControl<View>
          label="Customers to show"
          value={view}
          onChange={(next) => router.replace(next === "forms" ? `${pathname}?view=forms` : pathname, { scroll: false })}
          options={[
            { value: "all", label: "All customers" },
            { value: "forms", label: "From forms" },
          ]}
        />
        <Link href={FORMS_HREF} className={buttonStyles({ variant: "secondary", size: "sm" })}>
          <ClipboardList className="size-3.5" aria-hidden />
          Forms
        </Link>
      </div>
      {view === "forms" ? <FromFormsView /> : <LeadsView />}
    </div>
  );
}
