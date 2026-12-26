import Link from 'next/link';
import type { ComponentType } from 'react';

import { BrainIcon, CalendarIcon, VideoIcon, type IconProps } from '@/components/ui/icons';

import { formatMoment } from '../format';
import type { Cohort } from '../schemas';

const COURSES_HREF = '/courses';

type Step = { icon: ComponentType<IconProps>; title: string; href?: string; text: string };

type NextStepsProps = {
  cohort: Cohort | undefined;
  /** Their calendar already has the sessions, so there's nothing to add. */
  isCalendarSynced?: boolean;
};

/** S6 "What happens next": the course, the welcome call (when there is one), the calendar. */
export function NextSteps({ cohort, isCalendarSynced = false }: NextStepsProps) {
  const sessions = `${cohort?.classCount ?? 12} sessions`;
  const steps: Step[] = [
    {
      icon: BrainIcon,
      title: 'Start the Complete Course',
      href: COURSES_HREF,
      text: "It's unlocked now. Module 1 takes about 20 minutes.",
    },
    ...(cohort?.welcomeCallAt
      ? [
          {
            icon: VideoIcon,
            title: 'Join the welcome call',
            text: `${formatMoment(cohort.welcomeCallAt)}. Meet Dr. Dieter and your group.`,
          },
        ]
      : []),
    {
      icon: CalendarIcon,
      title: isCalendarSynced
        ? `Your ${sessions} are in your calendar`
        : `Add your ${sessions} to your calendar`,
      text: "We'll also remind you the day before each one.",
    },
  ];

  return (
    <section aria-labelledby="whats-next">
      <h2 id="whats-next" className="text-overline text-muted uppercase">
        What happens next
      </h2>
      <ul className="mt-4 flex flex-col gap-4">
        {steps.map(({ icon: Icon, title, href, text }) => (
          <li key={title} className="flex gap-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-orange-50 text-primary">
              <Icon className="size-5" />
            </span>
            <span>
              <span className="block text-body-compact font-bold text-heading">
                {href ? (
                  <Link href={href} className="hover:underline">
                    {title}
                  </Link>
                ) : (
                  title
                )}
              </span>
              <span className="block text-caption text-muted">{text}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
