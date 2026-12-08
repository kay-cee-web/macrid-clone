import { Checkbox } from "@/components/ui/Checkbox";
import { CHANNEL_COLUMNS, groupLabel } from "@/data/notifications";
import { cn } from "@/lib/cn";
import type { NotificationChannel, NotificationSettings } from "@/types/notification";

type NotificationEventTableProps = {
  settings: NotificationSettings;
  onToggle: (event: string, channel: NotificationChannel, on: boolean) => void;
};

/**
 * Every event, grouped, with a box per channel. A channel switched off above
 * dims its column but stays editable, so the choices are ready when it's back on.
 */
export function NotificationEventTable({ settings, onToggle }: NotificationEventTableProps) {
  return (
    <div className="overflow-hidden rounded-[14px] border border-line bg-surface">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-line text-xs text-muted">
            <th scope="col" className="px-4 py-3 text-left font-medium">
              Tell me when
            </th>
            {CHANNEL_COLUMNS.map((channel) => (
              <th key={channel.key} scope="col" className="w-16 px-1 py-3 text-center font-medium sm:w-20">
                {channel.label}
              </th>
            ))}
          </tr>
        </thead>

        {settings.groups.map((group) => {
          const rows = settings.events.filter((event) => event.group === group);
          if (!rows.length) return null;
          return (
            <tbody key={group} className="divide-y divide-line border-b border-line last:border-b-0">
              <tr className="bg-raised/50">
                <th scope="colgroup" colSpan={CHANNEL_COLUMNS.length + 1} className="px-4 py-2 text-left text-xs font-medium text-faint">
                  {groupLabel(group)}
                </th>
              </tr>
              {rows.map((event) => (
                <tr key={event.key}>
                  <th scope="row" className="px-4 py-3 text-left font-normal text-ink">
                    {event.label}
                  </th>
                  {CHANNEL_COLUMNS.map((channel) => (
                    <td key={channel.key} className={cn("px-1 py-3", !settings.channels[channel.key] && "opacity-40")}>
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
          );
        })}
      </table>
    </div>
  );
}
