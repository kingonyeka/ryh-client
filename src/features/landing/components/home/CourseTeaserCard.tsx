import Image from 'next/image';

import { ComingSoonButton } from '@/components/ui/ComingSoonButton';
import { PlayIcon } from '@/components/ui/icons';
import { formatMoney } from '@/lib/format-money';

import type { CourseCard as Course } from '../../types';
import { CountUpText } from '../shared/CountUp';

type CourseTeaserCardProps = { course: Course; actionLabel: string };

/**
 * A1 "Learn at your own pace." (redrawn): photo with a "Free preview" pill and a play disc, the
 * course, its price, then a ruled footer with "Watch the free intro" (coming soon).
 */
export function CourseTeaserCard({ course, actionLabel }: CourseTeaserCardProps) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl bg-background shadow-raised">
      <div className="relative h-50 shrink-0">
        <Image
          src={course.image.src}
          alt={course.image.alt}
          fill
          sizes="(min-width: 75rem) 25rem, (min-width: 48rem) 50vw, 100vw"
          className="object-cover"
        />
        <span className="absolute top-3 left-3 flex h-8 items-center rounded-full bg-background px-4 text-caption text-navy-900">
          {course.badge.label}
        </span>
        {/* Decorative: the intro isn't playable yet (the button below says so). */}
        <span
          aria-hidden="true"
          className="absolute inset-0 m-auto flex size-12 items-center justify-center rounded-full bg-background text-navy-800 shadow-low"
        >
          <PlayIcon className="size-4 translate-x-px fill-current" />
        </span>
      </div>
      <div className="flex flex-1 flex-col px-6 pt-6 pb-6">
        <p className="text-eyebrow text-orange-800 uppercase">{course.eyebrow}</p>
        <h3 className="mt-2 text-title font-bold text-navy-800">{course.title}</h3>
        <p className="mt-auto pt-6 text-caption text-muted">
          <CountUpText text={course.meta} />
        </p>
        <p className="mt-2 flex flex-wrap items-baseline gap-x-3">
          <span className="text-h1 text-navy-800">
            {formatMoney(course.priceCents, 'USD', { isTrimmingWholeAmounts: true })}
          </span>
          <span className="text-caption text-muted">{course.priceNote}</span>
        </p>
      </div>
      <div className="border-t border-border px-6 py-6">
        <ComingSoonButton
          variant="secondary"
          className="w-full border-navy-500 bg-surface text-label text-navy-800 enabled:hover:bg-surface enabled:active:bg-surface"
        >
          {actionLabel}
        </ComingSoonButton>
      </div>
    </article>
  );
}
