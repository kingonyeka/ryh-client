'use client';

import { useId } from 'react';

import { Badge } from '@/components/ui/Badge';
import { Switch } from '@/components/ui/Switch';
import { cn } from '@/lib/utils';

import { NOTIFICATION_CHANNELS, NOTIFICATION_TOPICS, type ChannelKey } from '../constants';
import type { ChannelSettings } from '../schemas';

// Each channel column is 104px on desktop, so the switches line up under their headings.
const COLUMN_CLASSES = 'md:w-26 md:justify-center';

type NotificationMatrixProps = {
  channels: Record<string, ChannelSettings>;
  /** Topics whose email can't be turned off. */
  required: readonly string[];
  onChange: (topic: string, channel: ChannelKey, isOn: boolean) => void;
};

type TopicRowProps = Omit<NotificationMatrixProps, 'channels' | 'required'> & {
  topic: (typeof NOTIFICATION_TOPICS)[number];
  row: ChannelSettings;
  isRequired: boolean;
};

function TopicRow({ topic, row, isRequired, onChange }: TopicRowProps) {
  const titleId = useId();
  const requiredId = useId();

  return (
    <div
      role="group"
      aria-labelledby={titleId}
      className="flex flex-col gap-4 border-t border-border px-4 py-4 md:flex-row md:items-center md:gap-0 md:py-4 md:pr-4 md:pl-6"
    >
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p id={titleId} className="text-label font-medium text-heading">
            {topic.title}
          </p>
          {isRequired && <Badge>Required</Badge>}
        </div>
        <p className="mt-0.5 text-caption text-muted">{topic.description}</p>
        {isRequired && (
          <span id={requiredId} hidden>
            Required: email stays on for this topic.
          </span>
        )}
      </div>
      <div className="flex flex-wrap gap-x-6 gap-y-3 md:flex-nowrap md:gap-0">
        {NOTIFICATION_CHANNELS.map((channel) => {
          const isLocked = isRequired && channel.key === 'email';
          return (
            <div key={channel.key} className={cn('flex items-center gap-2', COLUMN_CLASSES)}>
              {/* The column heading names the switch on desktop; this does on mobile. */}
              <span aria-hidden="true" className="text-body-sm text-foreground md:hidden">
                {channel.label}
              </span>
              <Switch
                aria-label={channel.label}
                aria-describedby={isLocked ? requiredId : undefined}
                isChecked={row[channel.key]}
                isLocked={isLocked}
                onChange={(isOn) => onChange(topic.key, channel.key, isOn)}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** NT·02: one row per topic, an Email / SMS / In-app switch in each. */
export function NotificationMatrix({ channels, required, onChange }: NotificationMatrixProps) {
  return (
    <section
      aria-label="What we tell you about"
      className="overflow-hidden rounded-lg border border-border bg-background"
    >
      <div
        aria-hidden="true"
        className="flex h-12 items-center bg-surface px-4 text-caption font-semibold text-foreground md:pr-4 md:pl-6"
      >
        <span className="flex-1">What we tell you about</span>
        {NOTIFICATION_CHANNELS.map((channel) => (
          <span key={channel.key} className={cn('hidden text-center md:block', COLUMN_CLASSES)}>
            {channel.label}
          </span>
        ))}
      </div>
      <div>
        {NOTIFICATION_TOPICS.map((topic) => {
          const row = channels[topic.key];
          return row ? (
            <TopicRow
              key={topic.key}
              topic={topic}
              row={row}
              isRequired={required.includes(topic.key)}
              onChange={onChange}
            />
          ) : null;
        })}
      </div>
    </section>
  );
}
