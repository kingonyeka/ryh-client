import { CheckIcon, ClipboardPulseIcon } from '@/components/ui/icons';
import { PLAN_AREAS } from '@/features/reports';

import { DAYS, formatReminder, frequencyOf } from '../schedule';

type ItemSummaryProps = { title: string; area: string; source: string };

/** C·A2's top card: the recommendation and who made it. */
export function ItemSummary({ title, area, source }: ItemSummaryProps) {
  const areaLabel = PLAN_AREAS[area]?.label;
  return (
    <div className="flex items-center gap-4 rounded-lg bg-surface p-4">
      <span
        aria-hidden="true"
        className="flex size-10 shrink-0 items-center justify-center rounded-md bg-orange-50 text-orange-700"
      >
        <ClipboardPulseIcon className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-label font-semibold text-heading">{title}</p>
        <p className="mt-1 text-caption text-muted">{source}</p>
      </div>
      {areaLabel && <p className="hidden text-caption text-muted sm:block">{areaLabel}</p>}
    </div>
  );
}

function dayList(days: readonly number[]) {
  const names = DAYS.filter(({ day }) => days.includes(day)).map(({ name }) => name);
  if (names.length <= 1) return names.join('');
  return `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;
}

function whenLine(days: readonly number[]) {
  const frequency = frequencyOf(days);
  if (frequency === 'every_day') return 'A daily to-do appears in Today on your Home screen.';
  const when = frequency === 'weekdays' ? 'on weekdays' : `on ${dayList(days)}`;
  return `A to-do appears in Today on your Home screen ${when}.`;
}

type WhatHappensNextProps = { days: readonly number[]; remindAt: string | null };

/** C·A2's "What happens next", following the choices above it. */
export function WhatHappensNext({ days, remindAt }: WhatHappensNextProps) {
  const lines = [
    whenLine(days),
    'Tick it off on Home once it’s done. It takes a second.',
    remindAt
      ? `We remind you at ${formatReminder(remindAt)}, unless it’s already ticked.`
      : 'No reminder: you’ll find it on Home.',
  ];
  return (
    <section
      aria-labelledby="plan-next-title"
      className="rounded-lg border border-border px-4 py-4 md:px-5"
    >
      <h3 id="plan-next-title" className="text-label font-semibold text-heading">
        What happens next
      </h3>
      <ul className="mt-3 flex flex-col gap-3">
        {lines.map((line) => (
          <li key={line} className="flex gap-3 text-body-sm text-foreground">
            <span
              aria-hidden="true"
              className="flex size-5 shrink-0 items-center justify-center rounded-full bg-success-subtle text-success-strong"
            >
              <CheckIcon className="size-3.5" strokeWidth={2.5} />
            </span>
            {line}
          </li>
        ))}
      </ul>
    </section>
  );
}
