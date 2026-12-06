import Image from 'next/image';

import { ButtonLink } from '@/components/ui/ButtonLink';
import { ComingSoonButton } from '@/components/ui/ComingSoonButton';
import { formatMoney } from '@/lib/format-money';
import { cn } from '@/lib/utils';

import type { CourseCard as Course } from '../../types';

const BUTTON_CLASSES = 'h-10 w-full border-subtle text-label';

// 04 draws the catalogue cards; A1's "Learn at your own pace." draws the same cards with a
// tighter corner, wider text margins and a shorter foot.
const VARIANTS = {
  catalogue: {
    card: 'rounded-xl',
    body: 'px-5 pt-6 pb-6',
    title: 'mt-3',
    meta: 'mt-2',
    price: 'mt-3',
  },
  teaser: {
    card: 'rounded-md',
    body: 'px-6 pt-7 pb-3',
    title: 'mt-2',
    meta: 'mt-3',
    price: 'mt-2',
  },
} as const;

type CourseCardProps = {
  course: Course;
  variant?: keyof typeof VARIANTS;
  /** Replaces the course's own button label (A1: "Watch the free intro"). */
  actionLabel?: string;
};

/** One course or program: "All courses & programs" (04) and the landing page's courses (A1). */
export function CourseCard({ course, variant = 'catalogue', actionLabel }: CourseCardProps) {
  const style = VARIANTS[variant];
  const label = actionLabel ?? course.action.label;

  return (
    <article
      className={cn(
        'flex h-full flex-col overflow-hidden border border-border bg-background',
        style.card,
      )}
    >
      <div className="relative h-50 shrink-0">
        <Image
          src={course.image.src}
          alt={course.image.alt}
          fill
          sizes="(min-width: 75rem) 19rem, (min-width: 48rem) 50vw, 100vw"
          className="object-cover"
        />
        <span
          className={cn(
            'absolute top-4 left-4 flex h-6 items-center rounded-sm px-2 text-caption font-semibold',
            course.badge.isAccent ? 'bg-primary text-on-primary' : 'bg-background text-action-text',
          )}
        >
          {course.badge.label}
        </span>
      </div>
      <div className={cn('flex flex-1 flex-col', style.body)}>
        <p className="text-eyebrow text-primary uppercase">{course.eyebrow}</p>
        <h3 className={cn('text-body-md font-bold text-foreground', style.title)}>
          {course.title}
        </h3>
        <p className={cn('text-caption text-muted', style.meta)}>{course.meta}</p>
        <p className={cn('text-h1-mobile text-foreground', style.price)}>
          {formatMoney(course.priceCents, 'USD', { isTrimmingWholeAmounts: true })}
        </p>
        <p className="mt-1 text-caption text-muted">{course.priceNote}</p>
        <div className="mt-auto pt-5">
          {course.action.href ? (
            <ButtonLink href={course.action.href} variant="secondary" className={BUTTON_CLASSES}>
              {label}
            </ButtonLink>
          ) : (
            <ComingSoonButton variant="secondary" className={BUTTON_CLASSES}>
              {label}
            </ComingSoonButton>
          )}
        </div>
      </div>
    </article>
  );
}
