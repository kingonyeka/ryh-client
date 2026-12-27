import Link from 'next/link';
import type { ComponentType, ReactNode } from 'react';

import dieterPhoto from '@/assets/marketing/about/dr-dieter.jpg';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { ContentImage } from '@/components/ui/ContentImage';
import { BarChartIcon, DocumentIcon, PlayCircleIcon, type IconProps } from '@/components/ui/icons';
import { ProgressBar } from '@/components/ui/ProgressBar';
import type { Enrolment, Program } from '@/features/enrollment';
import {
  dayPhrase,
  formatClock,
  formatDay,
  formatDayAndMonth,
  formatTime,
  isEvening,
} from '@/lib/dates';
import { cn } from '@/lib/utils';

import { classHref, LEARN_HREFS } from '../../learn-links';

/** "Book a Fit call": the booking page with the Fit Consultation picked. */
export const FIT_CALL_HREF = '/book?option=fit';
const PROGRAM_NAME = '12-Week Metabolic Reset';
const MAX_ITEMS = 3;

export type BandItem = {
  key: string;
  icon: ComponentType<IconProps>;
  title: string;
  detail: string;
  href?: string;
  onClick?: () => void;
};

const ITEM_CLASSES = 'flex items-center gap-3 rounded-md bg-brand-raised px-4 py-3 text-on-brand';

/** One row of the band's side list; a link when it goes somewhere. */
export function BandRow({ item }: { item: BandItem }) {
  const { icon: Icon, title, detail, href, onClick } = item;
  const actionClasses = cn(
    ITEM_CLASSES,
    'w-full press text-left hover:bg-navy-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
  );
  const body = (
    <>
      <Icon className="size-5" />
      <span className="min-w-0">
        <span className="block text-body-sm font-semibold">{title}</span>
        <span className="block text-caption text-on-brand-muted">{detail}</span>
      </span>
    </>
  );
  return (
    <li>
      {href ? (
        <Link href={href} className={actionClasses}>
          {body}
        </Link>
      ) : onClick ? (
        <button type="button" onClick={onClick} className={actionClasses}>
          {body}
        </button>
      ) : (
        <div className={ITEM_CLASSES}>{body}</div>
      )}
    </li>
  );
}

type BandProps = {
  labelledBy: string;
  /** The picture on the left (the coach, or the certificate). */
  media: ReactNode;
  children: ReactNode;
  listTitle: string;
  items: BandItem[];
};

/** The navy band of LV·01/04/05: a picture, the main part, and a short list on the right. */
export function Band({ labelledBy, media, children, listTitle, items }: BandProps) {
  return (
    <section
      aria-labelledby={labelledBy}
      className="grid gap-7 rounded-lg bg-brand-deep p-6 md:p-7 lg:grid-cols-[auto_minmax(0,1fr)_17.5rem] lg:items-center"
    >
      <div className="hidden md:block">{media}</div>
      <div className="min-w-0">{children}</div>
      {items.length > 0 && (
        <div>
          <p className="text-eyebrow text-on-brand uppercase">{listTitle}</p>
          <ul className="mt-3 flex flex-col gap-2">
            {items.slice(0, MAX_ITEMS).map((item) => (
              <BandRow key={item.key} item={item} />
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

function CoachPhoto() {
  return (
    <div className="relative h-45 w-55 overflow-hidden rounded-md">
      <ContentImage src={dieterPhoto} alt="" fill sizes="220px" className="object-cover" />
    </div>
  );
}

const CHIP_CLASSES =
  'inline-block rounded-full bg-info-50 px-3 py-1 text-eyebrow text-info-700 uppercase';

/** "Next live class tonight · 7:00 PM ET · Meal timing & cravings with Dr. Dieter" */
function nextClassLine(session: NonNullable<Enrolment['thisWeek']>['session'], now: Date) {
  if (!session || session.cancelled || session.state === 'ended') return undefined;
  const day = dayPhrase(session.startsAt, now);
  const when = day === 'today' && isEvening(new Date(session.startsAt)) ? 'tonight' : day;
  return `Next live class ${when} · ${formatTime(session.startsAt)} · ${session.title}`;
}

/** "This week": what's due, what closes, and the newest replay. */
function memberItems(enrolment: Enrolment): BandItem[] {
  const base = LEARN_HREFS.coaching;
  const due = enrolment.comingUp.flatMap((item): BandItem[] => {
    if (item.kind === 'assignment_due') {
      const detail = `Due ${formatDay(item.at)}`;
      return [
        {
          key: `a-${item.week}`,
          icon: DocumentIcon,
          title: 'Assignment',
          detail,
          href: `${base}/assignments`,
        },
      ];
    }
    if (item.kind === 'quiz_closes') {
      const detail = `Closes ${formatDay(item.at)}`;
      return [
        {
          key: `q-${item.week}`,
          icon: BarChartIcon,
          title: 'Quiz',
          detail,
          href: `${base}/quizzes`,
        },
      ];
    }
    return [];
  });
  const replay = enrolment.replays[0];
  const replays: BandItem[] = replay
    ? [
        {
          key: 'replay',
          icon: PlayCircleIcon,
          title: 'Replay',
          detail: `Week ${replay.week} is ready`,
          href: `${base}/replays`,
        },
      ]
    : [];
  return [...due, ...replays];
}

const TITLE_ID = 'learn-coaching-title';

type MemberCoachingProps = { enrolment: Enrolment; now: Date };

/** LV·01: their place in the 12-week program, the next class and this week's work. */
export function MemberCoaching({ enrolment, now }: MemberCoachingProps) {
  const { progress, program } = enrolment;
  const session = enrolment.thisWeek?.session ?? null;
  const line = nextClassLine(session, now);
  const isJoinOpen = session ? Date.parse(session.joinOpensAt) <= now.getTime() : false;
  const weekText = `Week ${progress.week} of ${progress.of}`;

  return (
    <Band
      labelledBy={TITLE_ID}
      media={<CoachPhoto />}
      listTitle="This week"
      items={memberItems(enrolment)}
    >
      <p className={CHIP_CLASSES}>
        Coaching · {progress.started ? weekText : `Starts in ${progress.startsInDays ?? 0} days`}
      </p>
      <h3 id={TITLE_ID} className="mt-4 text-h2 text-on-brand">
        {program.title}
      </h3>
      {line && <p className="mt-4 text-body text-on-brand-muted">{line}</p>}
      <div className="mt-4 flex items-center gap-3">
        <ProgressBar
          value={progress.week}
          max={progress.of}
          label="Program progress"
          valueText={weekText}
          className="flex-1 bg-brand-raised"
        />
        <span className="text-caption font-semibold whitespace-nowrap text-on-brand">
          {weekText}
        </span>
      </div>
      <div className="mt-6 flex flex-col gap-3 md:flex-row md:flex-wrap md:items-center">
        {session && line && (
          <ButtonLink href={classHref(session.id)} className="md:w-46">
            Join live class
          </ButtonLink>
        )}
        <ButtonLink href={LEARN_HREFS.coaching} variant="secondary" className="md:w-46">
          Open coaching
        </ButtonLink>
        {session && line && !isJoinOpen && (
          <p className="text-caption text-on-brand-muted">
            Join opens at {formatClock(session.joinOpensAt)}
          </p>
        )}
      </div>
    </Band>
  );
}

type CoachingPitchProps = { program: Program | undefined; price: string | undefined };

/** LV·05/06: the program, for members who aren't in it. */
export function CoachingPitch({ program, price }: CoachingPitchProps) {
  const startsOn = program?.nextCohort?.startsOn ?? program?.nextSignupsCohortStartsOn;
  const coach = program?.coach.name ?? 'Dr. Dieter';
  const items: BandItem[] = [
    {
      key: 'class',
      icon: DocumentIcon,
      title: 'Live class',
      detail: program ? `${program.week.liveClassMinutes} min with ${coach}` : `With ${coach}`,
    },
    {
      key: 'assignment',
      icon: BarChartIcon,
      title: 'Assignment',
      detail: 'Short, practical tasks',
    },
    { key: 'replays', icon: PlayCircleIcon, title: 'Replays', detail: 'Watch any class again' },
  ];

  return (
    <Band labelledBy={TITLE_ID} media={<CoachPhoto />} listTitle="Every week" items={items}>
      <p className={CHIP_CLASSES}>
        Live coaching{startsOn ? ` · Next group starts ${formatDayAndMonth(startsOn)}` : ''}
      </p>
      <h3 id={TITLE_ID} className="mt-4 text-h2 text-on-brand">
        {program?.title ?? PROGRAM_NAME}
      </h3>
      <p className="mt-4 text-body text-on-brand-muted">
        Weekly live classes with {coach}
        {program ? ` in a group of ${program.maxPeople}` : ''}, plus assignments, quizzes and
        replays.
      </p>
      <div className="mt-6 flex flex-col gap-3 md:flex-row md:flex-wrap md:items-center">
        <ButtonLink href={LEARN_HREFS.coaching} className="md:w-46">
          See coaching
        </ButtonLink>
        <ButtonLink href={FIT_CALL_HREF} variant="secondary" className="md:w-46">
          Book a Fit call
        </ButtonLink>
        {price && <p className="text-caption text-on-brand-muted">From {price}</p>}
      </div>
    </Band>
  );
}
