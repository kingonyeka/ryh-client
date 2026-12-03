import { cn } from '@/lib/utils';

import { NOTIFICATION_CHANNELS, NOTIFICATION_TOPICS } from '../constants';

const BAR_CLASSES = 'rounded-full bg-surface motion-safe:animate-pulse';

/** NT·02 while the preferences load: the table's shape, without values. */
export function NotificationSettingsSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading your notification settings"
      className="overflow-hidden rounded-lg border border-border bg-background"
    >
      <div className="h-12 bg-surface" />
      {NOTIFICATION_TOPICS.map((topic) => (
        <div
          key={topic.key}
          className="flex flex-col gap-4 border-t border-border px-4 py-4 md:flex-row md:items-center md:pr-4 md:pl-6"
        >
          <div className="flex-1">
            <div className={cn('h-4 w-48', BAR_CLASSES)} />
            <div className={cn('mt-2 h-3 w-64 max-w-full', BAR_CLASSES)} />
          </div>
          <div className="flex gap-6 md:gap-0">
            {NOTIFICATION_CHANNELS.map((channel) => (
              <div key={channel.key} className="md:flex md:w-26 md:justify-center">
                <div className={cn('h-5.5 w-10', BAR_CLASSES)} />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
