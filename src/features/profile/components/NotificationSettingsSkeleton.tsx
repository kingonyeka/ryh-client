import { Skeleton } from '@/components/ui/Skeleton';

import { NOTIFICATION_CHANNELS, NOTIFICATION_TOPICS } from '../constants';

/** NT·02 while the preferences load: the table's shape, without values. */
export function NotificationSettingsSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading your notification settings"
      className="overflow-hidden rounded-lg border border-border bg-background"
    >
      <Skeleton className="h-12 rounded-none" />
      {NOTIFICATION_TOPICS.map((topic) => (
        <div
          key={topic.key}
          className="flex flex-col gap-4 border-t border-border px-4 py-4 md:flex-row md:items-center md:pr-4 md:pl-6"
        >
          <div className="flex-1">
            <Skeleton className="h-4 w-48 rounded-full" />
            <Skeleton className="mt-2 h-3 w-64 max-w-full rounded-full" />
          </div>
          <div className="flex gap-6 md:gap-0">
            {NOTIFICATION_CHANNELS.map((channel) => (
              <div key={channel.key} className="md:flex md:w-26 md:justify-center">
                <Skeleton className="h-5.5 w-10 rounded-full" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
