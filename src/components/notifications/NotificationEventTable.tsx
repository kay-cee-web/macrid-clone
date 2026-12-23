import { Checkbox } from "@/components/ui/Checkbox";
import { CHANNEL_COLUMNS, groupLabel } from "@/data/notifications";
import { cn } from "@/lib/cn";
import type { EventSetting, NotificationChannel, NotificationSettings } from "@/types/notification";

type NotificationEventTableProps = {
  settings: NotificationSettings;
  onToggle: (event: string, channel: NotificationChannel, on: boolean) => void;
};

/**
 * "What you're told about": one table per group, in the order `groups` lists
 * them, a row per event with a box for Bell, Email and Chat. A channel switched
 * off above greys its column but stays editable — the saved choices stay, they
 * just don't send — so they're ready when it's back on.
 */
export function NotificationEventTable({ settings, onToggle }: NotificationEventTableProps) {
  return (
    <div className="grid gap-4">
      {settings.groups.map((group) => {
        const rows = settings.events.filter((event) => event.group === group);
        return rows.length ? (
          <GroupTable key={group} title={groupLabel(group)} rows={rows} channels={settings.channels} onToggle={onToggle} />
        ) : null;
      })}
    </div>
  );
}

type GroupTableProps = {
  title: string;
  rows: EventSetting[];
  channels: NotificationSettings["channels"];
  onToggle: NotificationEventTableProps["onToggle"];
};

function GroupTable({ title, rows, channels, onToggle }: GroupTableProps) {
  const dim = (channel: NotificationChannel) => !channels[channel] && "opacity-40";

  return (
    <div className="overflow-hidden rounded-[14px] border border-line bg-surface">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-line bg-raised/50 text-xs">
            <th scope="col" className="px-4 py-2.5 text-left font-medium text-ink">
              {title}
            </th>
            {CHANNEL_COLUMNS.map((channel) => (
              <th
                key={channel.key}
                scope="col"
                className={cn("w-16 px-1 py-2.5 text-center font-medium text-muted transition-opacity sm:w-20", dim(channel.key))}
              >
                {channel.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((event) => (
            <tr key={event.key}>
              <th scope="row" className="px-4 py-3 text-left font-normal text-ink">
                {event.label}
              </th>
              {CHANNEL_COLUMNS.map((channel) => (
                <td key={channel.key} className={cn("px-1 py-3 transition-opacity", dim(channel.key))}>
                  <Checkbox
                    id={`notify-${event.key}-${channel.key}`}
                    label={<span className="sr-only">{`${channel.label}: ${event.label}`}</span>}
                    checked={event[channel.key]}
                    onChange={(change) => onToggle(event.key, channel.key, change.target.checked)}
                    className="justify-items-center"
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
