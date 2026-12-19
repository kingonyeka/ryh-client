'use client';

import type { ComponentType } from 'react';

import { ButtonLink } from '@/components/ui/ButtonLink';
import {
  BarChartIcon,
  PlayCircleIcon,
  StarIcon,
  VideoIcon,
  type IconProps,
} from '@/components/ui/icons';
import { formatPrice, priceOf, useDisplayCurrency, useProducts } from '@/features/checkout';
import type { Program } from '@/features/enrollment';
import { courseHref, coursePrice, featuredCourse, useCourses } from '@/features/learning';
import { cn } from '@/lib/utils';

import { COACHING_HREFS } from '../../links';

const FIT_SLUG = 'fit-consultation';

type Offer = {
  icon: ComponentType<IconProps>;
  tone: string;
  title: string;
  detail: string;
  price: string | undefined;
  action: string;
  href: string;
};

/** CE·05 "While you wait": the self-paced course, the free assessment and a consultation. */
export function WhileYouWait({ program }: { program: Program }) {
  const courses = useCourses(true);
  const products = useProducts();
  const currency = useDisplayCurrency();
  const course = courses.data && featuredCourse(courses.data);
  const fit = priceOf(products.data, FIT_SLUG, currency);
  const offers: Offer[] = [
    ...(course
      ? [
          {
            icon: PlayCircleIcon,
            tone: 'bg-accent-subtle text-accent',
            title: course.title,
            detail: `Self-paced · ${course.modules} modules · the same lessons coaching uses`,
            price: coursePrice(products.data, course, currency),
            action: 'View course',
            href: courseHref(course.slug),
          },
        ]
      : []),
    {
      icon: BarChartIcon,
      tone: 'bg-info-subtle text-info-strong',
      title: 'Free metabolic assessment',
      detail: '4 minutes · see what may be driving your weight',
      price: 'Free',
      action: 'Take the free assessment',
      href: COACHING_HREFS.assessment,
    },
    {
      icon: VideoIcon,
      tone: 'bg-success-subtle text-success-strong',
      title: '30-min consultation',
      detail: `One-to-one video call with ${program.coach.name}`,
      price: fit && formatPrice(fit.unitAmount, fit.currency),
      action: 'Book a call',
      href: COACHING_HREFS.consultation,
    },
  ];
  const { stats } = program;

  return (
    <section aria-labelledby="while-you-wait-title" className="mt-10">
      <h2 id="while-you-wait-title" className="text-h3 text-heading">
        While you wait
      </h2>
      <ul className="mt-6 grid gap-6 md:grid-cols-3">
        {offers.map(({ icon: Icon, tone, title, detail, price, action, href }) => (
          <li
            key={title}
            className="flex flex-col rounded-lg border border-border bg-background p-6"
          >
            <span
              aria-hidden="true"
              className={cn('flex size-11 items-center justify-center rounded-md', tone)}
            >
              <Icon className="size-5" />
            </span>
            <h3 className="mt-5 text-title text-heading">{title}</h3>
            <p className="mt-3 text-caption text-muted">{detail}</p>
            <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-5">
              <p className="text-h2 text-heading">{price}</p>
              <ButtonLink
                href={href}
                variant="secondary"
                size="sm"
                aria-label={`${action}: ${title}`}
              >
                {action}
              </ButtonLink>
            </div>
          </li>
        ))}
      </ul>
      {stats.cohortsCompleted > 0 && (
        <p className="mt-8 flex items-center gap-3 px-6 text-body-sm text-muted">
          <StarIcon className="size-5 text-warning-strong" />
          {[
            `${stats.cohortsCompleted} cohorts so far`,
            stats.attendanceRate !== null &&
              `members finished ${stats.attendanceRate}% of classes on average`,
            stats.averageRating !== null && `rated coaching ${stats.averageRating} out of 5`,
          ]
            .filter(Boolean)
            .join(' · ')
            .concat('.')}
        </p>
      )}
    </section>
  );
}
