"use client";

import Link from "next/link";
import { CircleAlert, ClipboardList } from "lucide-react";
import { CapturesList } from "@/components/capture/CapturesList";
import { Button } from "@/components/ui/Button";
import { buttonStyles } from "@/components/ui/button-styles";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { FORMS_HREF } from "@/data/campaigns";
import { useAsync } from "@/hooks/useAsync";
import { fetchCaptureSources } from "@/services/captureSources";

/**
 * Records › Customers › From forms (handoff v2): `GET /captures` — name,
 * email, company, form, score pill with its reason, status, and the answers on
 * expand — filtered by form, score and status on the server. Replies waiting
 * for a yes are in Briefing.
 */
export function FromFormsView() {
  const sources = useAsync(fetchCaptureSources, [], "Could not load your forms");

  if (sources.status === "error" && !sources.data) {
    return (
      <EmptyState
        tone="bad"
        icon={<CircleAlert />}
        title="Couldn't load your forms"
        description={sources.error}
        action={<Button variant="secondary" size="sm" onClick={sources.reload}>Try again</Button>}
      />
    );
  }
  if (!sources.data) return <Skeleton className="h-48 rounded-[14px]" />;
  if (!sources.data.sources.length) {
    return (
      <EmptyState
        icon={<ClipboardList />}
        title="No forms yet"
        description="Connect Google Forms, Typeform, Tally, Jotform, your website or any webhook, and every submission lands here, scored."
        action={<Link href={FORMS_HREF} className={buttonStyles({ size: "sm" })}>Add a form</Link>}
      />
    );
  }
  return <CapturesList sources={sources.data.sources} />;
}
