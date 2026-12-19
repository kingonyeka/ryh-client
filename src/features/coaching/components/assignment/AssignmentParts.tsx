import Link from 'next/link';

import { CheckCircleIcon, DocumentIcon } from '@/components/ui/icons';
import type { AssignmentDetail } from '@/features/enrollment';
import { LEARN_HREFS } from '@/features/learning';
import { daysUntil, formatDay, formatTime } from '@/lib/dates';

import { COACHING_HREFS } from '../../links';
import { Card, FactRows, Pill } from '../shared/parts';

const HOURS_PER_DAY = 24;

/** Learn / Coaching / Week 3 / Assignment (MT·08). */
export function Breadcrumbs({ week }: { week: number }) {
  const crumbs = [
    ['Learn', LEARN_HREFS.courses],
    ['Coaching', COACHING_HREFS.overview],
    [`Week ${week}`, COACHING_HREFS.overview],
  ] as const;
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-2 text-caption text-muted">
        {crumbs.map(([label, href]) => (
          <li key={label} className="flex items-center gap-2">
            <Link href={href} className="hover:text-heading hover:underline">
              {label}
            </Link>
            <span aria-hidden="true">/</span>
          </li>
        ))}
        <li aria-current="page" className="font-semibold text-heading">
          Assignment
        </li>
      </ol>
    </nav>
  );
}

/** "Due in 5 days", "Reviewed"… beside "WEEK 3 ASSIGNMENT". */
function StatusPill({ detail, now }: { detail: AssignmentDetail; now: Date }) {
  if (detail.state === 'reviewed') return <Pill tone="success">Reviewed</Pill>;
  if (detail.state === 'submitted') return <Pill tone="info">Submitted</Pill>;
  if (detail.state === 'opens_with_week') {
    return (
      <Pill tone="neutral">
        {detail.opensAt ? `Opens ${formatDay(detail.opensAt)}` : 'Not open yet'}
      </Pill>
    );
  }
  if (!detail.dueAt) return null;
  const days = daysUntil(detail.dueAt, now);
  if (Date.parse(detail.dueAt) < now.getTime())
    return <Pill tone="warning">Late · still welcome</Pill>;
  if (days === 0) return <Pill tone="accent">Due today</Pill>;
  return (
    <Pill tone="accent">
      Due in {days} {days === 1 ? 'day' : 'days'}
    </Pill>
  );
}

/** The icon, "WEEK 3 ASSIGNMENT", its status and the title. */
export function AssignmentTitle({ detail, now }: { detail: AssignmentDetail; now: Date }) {
  return (
    <div className="mt-8 flex gap-4">
      <span
        aria-hidden="true"
        className="flex size-14 shrink-0 items-center justify-center rounded-lg bg-accent-subtle text-accent"
      >
        <DocumentIcon className="size-6" />
      </span>
      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-3">
          <span className="text-overline text-accent uppercase">Week {detail.week} assignment</span>
          <StatusPill detail={detail} now={now} />
        </p>
        <h1 className="mt-2 text-h1-mobile text-heading md:text-h1">{detail.title}</h1>
      </div>
    </div>
  );
}

const STATUS: Record<string, string> = {
  opens_with_week: 'Not open yet',
  open: 'Not started',
  draft: 'Draft',
  submitted: 'Submitted',
  reviewed: 'Reviewed',
};

/** "Sun 31 Jan · 11:59 PM ET" */
const dueLine = (iso: string) => `${formatDay(iso)} · ${formatTime(iso)}`;

type FactsProps = {
  detail: AssignmentDetail;
  coach: string;
  /** When next week's assignment opens (after a review). */
  nextOpensAt: string | null | undefined;
};

/** The side card: due, status, who reviews it and when (MT·08), or what's next (MT·09). */
export function AssignmentFacts({ detail, coach, nextOpensAt }: FactsProps) {
  const { submission } = detail;
  const isDone = detail.state === 'submitted' || detail.state === 'reviewed';
  const reviewDays = Math.round(detail.reviewWithinHours / HOURS_PER_DAY);
  const rows: (readonly [string, string])[] = isDone
    ? [
        ['Submitted', submission?.submittedAt ? formatDay(submission.submittedAt) : '–'],
        ['Status', STATUS[detail.state] ?? detail.state],
        ['Reviewed by', submission?.reviewerName ?? coach],
        detail.state === 'reviewed'
          ? [
              'Next assignment',
              nextOpensAt ? `Opens ${formatDay(nextOpensAt)}` : 'That was the last one',
            ]
          : ['Feedback', `Within ${reviewDays} ${reviewDays === 1 ? 'day' : 'days'}`],
      ]
    : [
        ['Due', detail.dueAt ? dueLine(detail.dueAt) : '–'],
        ['Status', STATUS[detail.state] ?? detail.state],
        ['Reviewed by', coach],
        ['Feedback', `Within ${reviewDays} ${reviewDays === 1 ? 'day' : 'days'}`],
      ];

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <h2 className="sr-only">About this assignment</h2>
        <FactRows rows={rows} />
      </Card>
      {detail.lookFor.length > 0 && (
        <section aria-labelledby="looks-for-title" className="px-6">
          <h2 id="looks-for-title" className="text-body font-semibold text-heading">
            What {coach} looks for
          </h2>
          <ul className="mt-3 flex flex-col gap-3">
            {detail.lookFor.map((item) => (
              <li key={item} className="flex items-center gap-2 text-caption text-muted">
                <CheckCircleIcon className="size-4 text-success-strong" />
                {item}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
