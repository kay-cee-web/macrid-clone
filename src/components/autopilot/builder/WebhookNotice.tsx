"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buttonStyles } from "@/components/ui/button-styles";
import { CopyField } from "@/components/ui/CopyField";
import { Skeleton } from "@/components/ui/Skeleton";
import { automationHref } from "@/data/autopilot";
import { useAsync } from "@/hooks/useAsync";
import { fetchAutomation } from "@/services/autopilot";
import type { Automation } from "@/types/autopilot";

/**
 * A webhook automation just turned on: its public URL, read again when the
 * activate answer didn't carry it, then on to the detail page.
 */
export function WebhookNotice({ automation }: { automation: Automation }) {
  const detail = useAsync(
    () => (automation.webhookUrl ? Promise.resolve(automation.webhookUrl) : fetchAutomation(automation.id).then((d) => d.automation.webhookUrl)),
    [automation.id, automation.webhookUrl],
    "Could not load the webhook URL",
  );

  return (
    <section className="grid gap-3 rounded-[14px] border border-good/40 bg-good-soft/40 p-4">
      <h3 className="text-sm font-medium text-ink">It&apos;s on. Send a POST with JSON to this URL to start it.</h3>
      {detail.status === "error" ? (
        <p className="text-sm text-bad">{detail.error}</p>
      ) : detail.data ? (
        <CopyField label="Webhook URL" value={detail.data} />
      ) : detail.status === "loading" ? (
        <Skeleton className="h-10 rounded-xl" />
      ) : (
        <p className="text-sm text-muted">The URL shows on the automation&apos;s page.</p>
      )}
      <Link href={automationHref(automation.id)} className={buttonStyles({ size: "sm", className: "w-fit gap-1.5" })}>
        Go to the automation
        <ArrowRight className="size-4" aria-hidden />
      </Link>
    </section>
  );
}
