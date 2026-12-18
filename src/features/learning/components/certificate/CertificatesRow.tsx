import Link from 'next/link';
import type { ReactNode } from 'react';

import { StarIcon } from '@/components/ui/icons';
import { formatDate } from '@/lib/dates';
import { cn } from '@/lib/utils';

import { certificateHref, courseHref } from '../../course-format';
import type { Certificate, MyCourses } from '../../schemas';

type Card = {
  key: string;
  title: string;
  detail: string;
  chip: string;
  href: string;
  isViewing: boolean;
  isEarned: boolean;
};

/** The ones earned, then the courses on their way to one. */
function cardsOf(
  viewingId: string,
  earned: readonly Certificate[],
  mine: MyCourses | undefined,
): Card[] {
  const going = (mine?.inProgress ?? []).map((course) => {
    const left = course.progress.totalLessons - course.progress.completedLessons;
    return {
      key: course.id,
      title: course.title,
      detail: `In progress · ${course.progress.completedLessons} of ${course.progress.totalLessons} lessons`,
      chip: `Finish ${left} ${left === 1 ? 'lesson' : 'lessons'} to earn it`,
      href: courseHref(course.slug),
      isViewing: false,
      isEarned: false,
    };
  });
  const waiting = (mine?.notStarted ?? []).map((course) => ({
    key: course.id,
    title: course.title,
    detail: 'Not started',
    chip: 'Earn it when you finish',
    href: courseHref(course.slug),
    isViewing: false,
    isEarned: false,
  }));
  return [
    ...earned.map((certificate) => ({
      key: certificate.id,
      title: certificate.title,
      detail: `Earned ${formatDate(certificate.completedAt)}`,
      chip: certificate.id === viewingId ? 'Viewing' : 'View',
      href: certificateHref(certificate.id),
      isViewing: certificate.id === viewingId,
      isEarned: true,
    })),
    ...going,
    ...waiting,
  ];
}

type CertificatesRowProps = {
  viewingId: string;
  earned: readonly Certificate[];
  mine: MyCourses | undefined;
};

/** CF·01 "Your certificates". */
export function CertificatesRow({ viewingId, earned, mine }: CertificatesRowProps): ReactNode {
  const cards = cardsOf(viewingId, earned, mine);
  if (cards.length < 2) return null;

  return (
    <section aria-labelledby="your-certificates" className="mt-8 print:hidden">
      <h2 id="your-certificates" className="text-overline text-muted uppercase">
        Your certificates
      </h2>
      <ul className="mt-3 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <li key={card.key} className="min-w-0">
            <Link
              href={card.href}
              aria-current={card.isViewing ? 'page' : undefined}
              className={cn(
                'flex h-full items-center gap-4 rounded-lg border bg-background p-4 hover:bg-surface focus-visible:outline-2 focus-visible:outline-focus',
                card.isViewing
                  ? 'border-primary'
                  : card.isEarned
                    ? 'border-border'
                    : 'border-dashed border-border',
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  'flex size-10 shrink-0 items-center justify-center rounded-md',
                  card.isEarned ? 'bg-orange-100 text-accent' : 'bg-slate-100 text-muted',
                )}
              >
                <StarIcon className="size-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-body font-bold text-heading">
                  {card.title}
                </span>
                <span className="block text-caption text-muted">{card.detail}</span>
              </span>
              <span
                className={cn(
                  'max-w-32 rounded-md px-2 py-1 text-right text-caption md:max-w-none',
                  card.isViewing ? 'bg-success-50 text-success-800' : 'bg-slate-100 text-muted',
                )}
              >
                {card.chip}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
