"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { NewslettersView } from "@/components/newsletters/NewslettersView";
import { OneSendsView } from "@/components/newsletters/OneSendsView";
import { SequencesView } from "@/components/sequences/SequencesView";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { EmailCampaignsView } from "./EmailCampaignsView";
import { SmsCampaignsView } from "./SmsCampaignsView";
import { WhatsAppCampaignsView } from "./WhatsAppCampaignsView";

const TABS = [
  { value: "email", label: "Email campaigns" },
  { value: "sequences", label: "Sequences" },
  { value: "newsletters", label: "Newsletters" },
  { value: "one-sends", label: "One-sends" },
  { value: "sms", label: "SMS" },
  { value: "whatsapp", label: "WhatsApp" },
] as const;
type Tab = (typeof TABS)[number]["value"];

const isTab = (value: string | null): value is Tab => TABS.some((tab) => tab.value === value);

/**
 * Records › Campaigns (handoff v2): the existing email campaigns, then
 * Sequences, Newsletters and One-sends, which agents can also make from chat,
 * and the SMS and WhatsApp campaigns that were already here. `?tab=` picks one;
 * the older `?channel=email|sms|whatsapp` still lands on the same tab.
 */
export function CampaignsView() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const requested = params.get("tab") ?? params.get("channel");
  const tab: Tab = isTab(requested) ? requested : "email";

  return (
    <div className="grid gap-6">
      <div className="scrollbar-none max-w-full overflow-x-auto">
        <SegmentedControl
          label="Campaign type"
          value={tab}
          onChange={(next) => router.replace(`${pathname}?tab=${next}`, { scroll: false })}
          options={TABS.map((option) => ({ value: option.value, label: option.label }))}
        />
      </div>
      {tab === "sequences" && <SequencesView />}
      {tab === "newsletters" && <NewslettersView />}
      {tab === "one-sends" && <OneSendsView />}
      {tab === "sms" && <SmsCampaignsView switcher={null} />}
      {tab === "whatsapp" && <WhatsAppCampaignsView switcher={null} />}
      {tab === "email" && <EmailCampaignsView switcher={null} />}
    </div>
  );
}
