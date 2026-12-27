import Link from 'next/link';
import type { ComponentType, ReactNode } from 'react';

import {
  ArrowRightIcon,
  CertificateIcon,
  ChartSquareIcon,
  ClockIcon,
  type IconProps,
} from '@/components/ui/icons';
import { cn } from '@/lib/utils';

import { formatMinutes } from '../../course-format';
import { CERTIFICATES_HREF } from '../../learn-links';
import type { ThisWeek } from '../../schemas';

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;

/** "5-day streak" and what keeps it going. */
function streakText(streakDays: number, learnedToday: boolean) {
  if (streakDays === 0) {
    return { title: 'No streak yet', note: 'Watch one lesson to start your streak' };
  }
  return {
    title: `${streakDays}-day streak`,
    note: learnedToday
      ? 'You learned today. Come back tomorrow to keep it going'
      : `Watch one lesson today to make it ${streakDays + 1}`,
  };
}

/** The day a dot stands for, from its UTC date ("2027-01-25" is a Monday). */
function weekdayOf(date: string) {
  return WEEKDAYS[new Date(`${date}T12:00:00Z`).getUTCDay()] ?? '';
}

function Day({ day }: { day: ThisWeek['days'][number] }) {
  const name = weekdayOf(day.date);
  const state = day.active ? 'learned' : day.today ? 'today' : 'not learned';
  return (
    <li
      className={cn(
        'flex size-7 items-center justify-center rounded-full text-eyebrow',
        day.active && 'bg-primary text-on-primary',
        !day.active && day.today && 'border border-dashed border-primary text-accent',
        !day.active && !day.today && 'bg-surface text-muted',
      )}
    >
      <span aria-hidden="true">{name.charAt(0)}</span>
      <span className="sr-only">
        {name}: {state}
      </span>
    </li>
  );
}

type StatProps = {
  icon: ComponentType<IconProps>;
  iconClassName: string;
  label?: string;
  value: string;
  note?: string;
  children?: ReactNode;
};

function Stat({ icon: Icon, iconClassName, label, value, note, children }: StatProps) {
  return (
    <div className="flex items-center gap-4">
      <span
        aria-hidden="true"
        className={cn(
          'flex size-10 shrink-0 items-center justify-center rounded-md',
          iconClassName,
        )}
      >
        <Icon className="size-5" />
      </span>
      <p className="min-w-0">
        {label && <span className="block text-caption text-muted">{label}</span>}
        <span className="block text-title text-heading">{value}</span>
        {note && <span className="block text-caption text-muted">{note}</span>}
      </p>
      {children}
    </div>
  );
}

type StreakBarProps = {
  streakDays: number;
  thisWeek: ThisWeek | undefined;
  certificatesEarned: number;
};

/** LV·01 top: the streak, this week's learning and the certificates earned. */
export function StreakBar({ streakDays, thisWeek, certificatesEarned }: StreakBarProps) {
  const streak = streakText(streakDays, thisWeek?.learnedToday ?? false);
  const lessons = thisWeek?.lessons ?? 0;
  const minutes = thisWeek?.minutes ?? 0;
  const hasEarned = certificatesEarned > 0;

  return (
    <section
      aria-label="Your learning this week"
      className="mt-8 flex flex-col gap-5 rounded-lg border border-border bg-background px-6 py-5 lg:flex-row lg:items-center"
    >
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 lg:flex-1">
        <Stat
          icon={ChartSquareIcon}
          iconClassName="bg-orange-100 text-accent"
          value={streak.title}
          note={streak.note}
        />
        {thisWeek && (
          <ol aria-label="This week" className="flex gap-2">
            {thisWeek.days.map((day) => (
              <Day key={day.date} day={day} />
            ))}
          </ol>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-4 border-border lg:gap-6 lg:border-l lg:pl-6">
        <Stat
          icon={ClockIcon}
          iconClassName="bg-surface text-heading"
          label="This week"
          value={
            minutes > 0
              ? `${plural(lessons, 'lesson')} · ${formatMinutes(minutes)}`
              : plural(lessons, 'lesson')
          }
        />
        <span aria-hidden="true" className="hidden h-10 border-l border-border lg:block" />
        <Stat
          icon={CertificateIcon}
          iconClassName="bg-success-50 text-success-800"
          label="Your certificates"
          value={hasEarned ? `${certificatesEarned} earned` : 'None yet'}
        >
          <Link
            href={CERTIFICATES_HREF}
            className="ml-auto inline-flex h-8 press items-center gap-2 rounded-md border border-border px-3 text-caption font-semibold text-accent hover:bg-action-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            {hasEarned ? 'View all' : 'How to earn'}
            <ArrowRightIcon className="size-4" />
          </Link>
        </Stat>
      </div>
    </section>
  );
}
