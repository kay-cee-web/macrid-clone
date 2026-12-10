"use client";

import { BellOff } from "lucide-react";
import { PanelHeading, Rows } from "@/components/app/SettingsPanels";
import { EditableRow } from "@/components/settings/EditableRow";
import { SettingRow } from "@/components/settings/SettingsSection";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { Switch } from "@/components/ui/Switch";
import { CHANNEL_COLUMNS } from "@/data/notifications";
import { useAuth } from "@/hooks/useAuth";
import { useNotificationSettings } from "@/hooks/useNotificationSettings";
import type { NotificationChannel } from "@/types/notification";
import { NotificationEventTable } from "./NotificationEventTable";

const CHANNEL_HELP: Record<NotificationChannel, string> = {
  in_app: "Briefing in Dexisphere.",
  email: "To the address below.",
  chat: "Your briefing channel on WhatsApp, Telegram or Slack, else your agent's chat.",
};

/** Settings → Notifications: three master switches, where email goes, then every event. */
export function NotificationSettingsPanel() {
  const { user } = useAuth();
  const { settings, status, error, reload, setChannel, setEvent, setEmailTo } = useNotificationSettings();

  return (
    <div className="grid gap-6">
      <PanelHeading title="Notifications" description="Alerts show in Briefing. Choose what also goes to email and chat." />

      {settings ? (
        <>
          <Rows>
            {CHANNEL_COLUMNS.map((channel) => (
              <SettingRow
                key={channel.key}
                label={channel.label}
                description={CHANNEL_HELP[channel.key]}
                htmlFor={`notify-channel-${channel.key}`}
              >
                <Switch
                  id={`notify-channel-${channel.key}`}
                  label={`${channel.label} notifications`}
                  checked={settings.channels[channel.key]}
                  onChange={(on) => setChannel(channel.key, on)}
                />
              </SettingRow>
            ))}
            <EditableRow
              label="Send emails to"
              description="Leave empty to use your account email."
              value={settings.emailTo}
              empty={user?.email || "Your account email"}
              placeholder={user?.email}
              type="email"
              onSave={setEmailTo}
            />
          </Rows>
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
          <Skeleton className="h-48 rounded-[14px]" />
          <Skeleton className="h-96 rounded-[14px]" />
        </div>
      )}
    </div>
  );
}
