"use client";

import { BellOff } from "lucide-react";
import { PanelHeading } from "@/components/app/SettingsPanels";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { useNotificationSettings } from "@/hooks/useNotificationSettings";
import { NotificationChannels } from "./NotificationChannels";
import { NotificationEventTable } from "./NotificationEventTable";

/**
 * Settings → Notifications (handoff 2026-12-23): where notifications go (the
 * bell, email and chat, each with a master switch), then what you're told
 * about, one table per group. Every control saves the moment it changes.
 */
export function NotificationSettingsPanel() {
  const { settings, status, error, reload, setChannel, setEvent, setEmailTo } = useNotificationSettings();

  return (
    <div className="grid gap-6">
      <PanelHeading title="Notifications" description="Choose where notifications go and what you're told about." />

      {settings ? (
        <>
          <NotificationChannels settings={settings} onChannel={setChannel} onEmailTo={setEmailTo} />
          <NotificationEventTable settings={settings} onToggle={setEvent} />
        </>
      ) : status === "error" ? (
        <EmptyState
          tone="bad"
          icon={<BellOff />}
          title="Couldn't load your notification settings"
          description={error}
          action={<Button variant="secondary" size="sm" onClick={reload}>Try again</Button>}
        />
      ) : (
        <div className="grid gap-3">
          <Skeleton className="h-56 rounded-[14px]" />
          <Skeleton className="h-96 rounded-[14px]" />
        </div>
      )}
    </div>
  );
}
