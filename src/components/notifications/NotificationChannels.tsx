"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { Rows } from "@/components/app/SettingsPanels";
import { EditableRow } from "@/components/settings/EditableRow";
import { SettingRow } from "@/components/settings/SettingsSection";
import { Switch } from "@/components/ui/Switch";
import { BRIEFING_HREF } from "@/data/notifications";
import { useAuth } from "@/hooks/useAuth";
import type { NotificationChannel, NotificationSettings } from "@/types/notification";

type NotificationChannelsProps = {
  settings: NotificationSettings;
  onChannel: (channel: NotificationChannel, on: boolean) => void;
  /** Awaited by the row, which shows a failure under the field. */
  onEmailTo: (value: string) => Promise<void>;
};

/** "Where notifications go": three master switches, with Send emails to under Email. */
export function NotificationChannels({ settings, onChannel, onEmailTo }: NotificationChannelsProps) {
  const { user } = useAuth();

  const master = (channel: NotificationChannel, label: string, description: ReactNode) => (
    <SettingRow label={label} description={description} htmlFor={`notify-channel-${channel}`}>
      <Switch
        id={`notify-channel-${channel}`}
        label={label}
        checked={settings.channels[channel]}
        onChange={(on) => onChannel(channel, on)}
      />
    </SettingRow>
  );

  return (
    <Rows>
      {master("in_app", "In the app (bell)", "The bell at the top of the app.")}
      {master("email", "Email", "To the address below.")}
      <EditableRow
        label="Send emails to"
        description="Leave empty to use your account email."
        value={settings.emailTo}
        empty={user?.email || "Your account email"}
        placeholder={user?.email}
        type="email"
        onSave={onEmailTo}
      />
      {master(
        "chat",
        "Chat (WhatsApp, Telegram or Slack)",
        <>
          Goes to your Briefing channel, or your agent&apos;s WhatsApp or Telegram if you haven&apos;t set one.{" "}
          <Link href={BRIEFING_HREF} className="font-medium text-accent hover:underline">
            Open Briefing
          </Link>
        </>,
      )}
    </Rows>
  );
}
