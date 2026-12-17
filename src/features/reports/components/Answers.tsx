import type { Profile } from '@/features/assessment';

import { CARD_CLASSES, Eyebrow } from './ReportParts';

type AnswersProps = { profile: Profile; date: string };

/** RP·02 "What you told us": their answers, a row per section. */
export function Answers({ profile, date }: AnswersProps) {
  const { summary = [], answered, total } = profile;
  if (summary.length === 0) return null;

  return (
    <section aria-labelledby="answers-title" className={CARD_CLASSES}>
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2 pb-4">
        <div>
          <Eyebrow>Your answers</Eyebrow>
          <h2 id="answers-title" className="mt-1 text-subheading text-heading">
            What you told us
          </h2>
        </div>
        <p className="text-caption text-muted">
          {[`${answered} of ${total} answered`, date].filter(Boolean).join(' · ')}
        </p>
      </div>
      <dl className="divide-y divide-border border-t border-border">
        {summary.map(({ title, lines }, index) => (
          <div
            key={title}
            className="grid gap-x-4 gap-y-1 py-3.5 md:grid-cols-[15.25rem_minmax(0,1fr)] md:items-center"
          >
            <dt className="flex items-center gap-4 text-body-md font-semibold text-heading">
              <span
                aria-hidden="true"
                className="flex size-7 shrink-0 items-center justify-center rounded-full bg-orange-50 text-caption font-bold text-orange-700"
              >
                {index + 1}
              </span>
              {title}
            </dt>
            <dd className="pl-11 text-body-compact text-foreground md:pl-0">{lines.join(' · ')}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
