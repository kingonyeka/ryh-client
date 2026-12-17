import Image from 'next/image';

import { ButtonLink } from '@/components/ui/ButtonLink';
import { ComingSoonButton } from '@/components/ui/ComingSoonButton';
import { PriceText } from '@/features/checkout';
import { cn } from '@/lib/utils';

import type { CourseCard as Course } from '../../types';

const BUTTON_CLASSES = 'h-10 w-full border-subtle text-label';

/** One course or program in "All courses & programs" (04). */
export function CourseCard({ course }: { course: Course }) {
  const label = course.action.label;

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-xl border border-border bg-background">
      <div className="relative h-50 shrink-0">
        <Image
          placeholder="blur"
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
      <div className="flex flex-1 flex-col px-5 pt-6 pb-6">
        <p className="text-eyebrow text-primary uppercase">{course.eyebrow}</p>
        <h3 className="mt-3 text-body-md font-bold text-foreground">{course.title}</h3>
        <p className="mt-2 text-caption text-muted">{course.meta}</p>
        <p className="mt-3 text-h1-mobile text-foreground">
          <PriceText text={`{${course.price}}`} />
        </p>
        <p className="mt-1 text-caption text-muted">
          <PriceText text={course.priceNote} />
        </p>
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
