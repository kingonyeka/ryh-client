'use client';

import { useState } from 'react';

import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import {
  BarChartIcon,
  CheckCircleIcon,
  DocumentIcon,
  PlayCircleIcon,
  ShieldIcon,
} from '@/components/ui/icons';
import { formatDate } from '@/lib/dates';

import { certificateHref, courseHref, lessonCounts } from '../../course-format';
import { LEARN_HREFS } from '../../learn-links';
import type { LearnView } from '../../learn-view';
import type { CourseCard } from '../../schemas';
import { CertificatePreview } from '../CertificatePreview';
import { Band, type BandItem } from './CoachingBand';
import { RateCourseDialog } from './RateCourseDialog';

const TITLE_ID = 'learn-just-completed-title';
const SUGGESTIONS = 2;

type JustCompletedBandProps = {
  done: NonNullable<LearnView['justCompleted']>;
  /** Courses to try next when nothing is going (LV·05): a free first lesson each. */
  suggestions: CourseCard[];
  priceOf: (course: CourseCard) => string | undefined;
  /** Not in the program: "Live coaching · Next group starts 3 Feb". */
  coachingNote: string | undefined;
};

/** LV·04/05: a course they just finished, its certificate, and what to do next. */
export function JustCompletedBand({
  done,
  suggestions,
  priceOf,
  coachingNote,
}: JustCompletedBandProps) {
  const [isRating, setIsRating] = useState(false);
  const { course, certificate, upNext, rated, finished } = done;
  const sheet = finished?.certificate ?? undefined;
  const completedAt = finished?.completedAt ?? sheet?.completedAt;
  const certificateLink = certificate ? certificateHref(certificate.id) : undefined;

  const items: BandItem[] = upNext
    ? [
        {
          key: 'next',
          icon: DocumentIcon,
          title: upNext.title,
          detail: `Continue · ${upNext.lessonsLeft} ${upNext.lessonsLeft === 1 ? 'lesson' : 'lessons'} left`,
          href: courseHref(upNext.slug),
        },
        ...(rated
          ? []
          : [
              {
                key: 'rate',
                icon: BarChartIcon,
                title: `Rate ${course.title}`,
                detail: 'Takes 1 minute',
                onClick: () => setIsRating(true),
              },
            ]),
        ...(certificateLink
          ? [
              {
                key: 'share',
                icon: PlayCircleIcon,
                title: 'Share your certificate',
                detail: 'LinkedIn or a link',
                href: certificateLink,
              },
            ]
          : []),
      ]
    : [
        ...suggestions.slice(0, SUGGESTIONS).map((other) => {
          const price = priceOf(other);
          return {
            key: other.id,
            icon: DocumentIcon,
            title: other.title,
            detail: price ? `Free first lesson · ${price}` : 'Free first lesson',
            href: courseHref(other.slug),
          };
        }),
        ...(coachingNote
          ? [
              {
                key: 'coaching',
                icon: PlayCircleIcon,
                title: 'Live coaching',
                detail: coachingNote,
                href: LEARN_HREFS.coaching,
              },
            ]
          : []),
      ];

  const media = sheet ? (
    <div aria-hidden="true" className="h-52 w-60 overflow-hidden rounded-sm">
      <CertificatePreview certificate={sheet} className="w-120 origin-top-left scale-50" />
    </div>
  ) : (
    <span className="flex size-20 items-center justify-center rounded-full bg-brand-raised text-on-brand">
      <ShieldIcon className="size-10" />
    </span>
  );

  return (
    <>
      <Band labelledBy={TITLE_ID} media={media} listTitle="Up next for you" items={items}>
        <p className="inline-flex items-center gap-2 rounded-sm bg-success-50 px-2 py-1 text-eyebrow text-success-800 uppercase">
          <CheckCircleIcon className="size-4" />
          Course complete{completedAt ? ` · ${formatDate(completedAt)}` : ''}
        </p>
        <h3 id={TITLE_ID} className="mt-4 text-h2 text-on-brand">
          You finished {course.title}
        </h3>
        <p className="mt-4 text-body text-on-brand-muted">
          {finished ? `${lessonCounts(finished)}. ` : ''}
          {certificate
            ? `Your certificate ${certificate.number} is ready to download and share.`
            : 'Your certificate is on its way.'}
        </p>
        <div className="mt-6 flex flex-col gap-3 md:flex-row">
          {certificateLink && (
            <ButtonLink href={certificateLink} className="md:w-46">
              View certificate
            </ButtonLink>
          )}
          {!rated && (
            <Button variant="secondary" className="md:w-46" onClick={() => setIsRating(true)}>
              Rate the course
            </Button>
          )}
        </div>
      </Band>
      <RateCourseDialog course={course} isOpen={isRating} onClose={() => setIsRating(false)} />
    </>
  );
}
