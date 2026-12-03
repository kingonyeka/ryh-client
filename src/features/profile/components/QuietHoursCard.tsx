'use client';

import { useId } from 'react';

import { ClockIcon } from '@/components/ui/icons';
import { Switch } from '@/components/ui/Switch';

import { formatQuietHours } from '../quiet-hours';
import type { QuietHours } from '../schemas';

type QuietHoursCardProps = {
  quietHours: QuietHours;
  timeZone: string | null;
  isOn: boolean;
  onChange: (isOn: boolean) => void;
};

/** NT·02 Quiet hours: only the on/off switch is editable; the times come from the API. */
export function QuietHoursCard({ quietHours, timeZone, isOn, onChange }: QuietHoursCardProps) {
  const titleId = useId();
  const descriptionId = useId();
  const hours = formatQuietHours(quietHours, timeZone);

  return (
    <section
      aria-labelledby={titleId}
      className="flex items-center gap-4 rounded-lg border border-border bg-background px-4 py-6 md:px-6"
    >
      <span
        aria-hidden="true"
        className="flex size-10 shrink-0 items-center justify-center rounded-md bg-surface text-foreground"
      >
        <ClockIcon className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <h2 id={titleId} className="text-subheading font-medium text-heading">
          Quiet hours
        </h2>
        <p id={descriptionId} className="text-caption text-muted">
          {isOn
            ? `No SMS or app alerts from ${hours}. Visit reminders still come through.`
            : `Turn on to pause SMS and app alerts from ${hours}.`}
        </p>
      </div>
      <Switch
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        isChecked={isOn}
        onChange={onChange}
      />
    </section>
  );
}
