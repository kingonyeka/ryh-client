import Link from 'next/link';
import type { ReactNode } from 'react';

import { Alert } from '@/components/ui/Alert';
import { RateStarsCard } from '@/features/consultations';
import { HomeNotesCard } from '@/features/notes';
import { TodayPlanCard } from '@/features/plan';
import { WithWeightCard } from '@/features/progress';
import { formatDay } from '@/lib/dates';
import { cn } from '@/lib/utils';

import { PORTAL_ACTIONS } from '../../constants';
import {
  hasBooked,
  hasCourse,
  isPaused,
  nextBooking,
  visitToRate,
  type HomeData,
  type HomeView,
} from '../../home-state';
import { CertificateHero } from './CertificateHero';
import { CourseCard } from './CourseCard';
import { HalfwayBand } from './HalfwayBand';
import { KeepGoing } from './KeepGoing';
import { LiveClassHero } from './LiveClassHero';
import { ConsultationCard, NewMemberHome } from './NewMemberHome';
import { NextVisitHero } from './NextVisitHero';
import { RecommendedCourses } from './RecommendedCourses';
import { SummaryRows } from './SummaryRows';
import { weekTaskRows } from '../../week-tasks';
import { ThisWeekList } from './ThisWeekList';
import { VisitSoonHero } from './VisitSoonHero';
import { WeekLessons } from './WeekLessons';

/** A missed instalment pauses the place: everything but the lessons is closed until it's paid. */
function PausedNotice() {
  return (
    <Alert tone="warning" title="Your place in the program is on hold" className="mt-6">
      A payment didn&apos;t go through. Your classes, replays, assignments and quizzes open again as
      soon as it&apos;s paid.{' '}
      <Link href={PORTAL_ACTIONS.payments} className="font-bold text-heading underline">
        Go to payments
      </Link>
    </Alert>
  );
}

function hero(view: HomeView, data: HomeData, now: Date): ReactNode {
  switch (view.kind) {
    case 'visit-soon':
      return <VisitSoonHero booking={view.booking} now={now} />;
    case 'next-visit':
      return <NextVisitHero booking={view.booking} now={now} />;
    case 'live-class':
      return (
        <LiveClassHero session={view.session} members={data.enrolment?.members ?? []} now={now} />
      );
    default:
      return null;
  }
}

type HomeBodyProps = { view: HomeView; data: HomeData; now: Date };

/** Everything under the greeting, for each version of Home. */
export function HomeBody({ view, data, now }: HomeBodyProps) {
  if (view.kind === 'new') return <NewMemberHome />;

  const { enrolment, courses } = data;
  const paused = isPaused(enrolment);
  const tasks = paused || !enrolment ? [] : weekTaskRows(enrolment, now);
  const heroPanel = hero(view, data, now);
  const hasWeekList = Boolean(heroPanel) && tasks.length > 0;
  const toRate = visitToRate(data);
  const isInCourse = hasCourse(data);
  const week =
    view.kind === 'course' && !paused && enrolment?.progress.started
      ? enrolment.weeks.find((item) => item.week === enrolment.progress.week)
      : undefined;
  const progress = enrolment?.progress;
  const isPastHalfway =
    progress?.started === true && progress.week * 2 >= progress.of && progress.week < progress.of;

  return (
    <>
      {paused && <PausedNotice />}
      {heroPanel && (
        <div
          className={cn(
            'mt-6 grid gap-6',
            tasks.length > 0 && 'lg:grid-cols-[minmax(0,1fr)_27.5rem]',
          )}
        >
          {heroPanel}
          {hasWeekList && <ThisWeekList tasks={tasks} now={now} />}
        </div>
      )}
      {/* Without the program's list, the plan's to-dos get their own card. */}
      {!hasWeekList && <TodayPlanCard className="mt-6" />}
      {toRate && (
        <RateStarsCard
          bookingId={toRate.id}
          title="How was your visit?"
          detail={`${toRate.visitType.shortName} with ${toRate.clinician.name} · ${formatDay(toRate.startsAt)}`}
          className="mt-6"
        />
      )}
      {view.kind === 'program-complete' && (
        <div className="mt-6">
          <CertificateHero certificate={view.certificate} />
          <KeepGoing />
        </div>
      )}
      {view.kind === 'returning' && (
        <div className="mt-6">
          <ConsultationCard isReturning={hasBooked(data)} />
        </div>
      )}
      {/* The weight card sits beside the week's lessons (D·02), else beside the course (D·01). */}
      {isInCourse && (
        <div className="mt-6">
          {week ? (
            <CourseCard enrolment={enrolment} courses={courses} />
          ) : (
            <WithWeightCard isEnabled>
              <CourseCard enrolment={enrolment} courses={courses} />
            </WithWeightCard>
          )}
        </div>
      )}
      {week && (
        <div className="mt-6">
          <WithWeightCard isEnabled>
            <WeekLessons week={week} />
          </WithWeightCard>
        </div>
      )}
      {view.kind === 'course' && !paused && isPastHalfway && !nextBooking(data, now) && (
        <HalfwayBand progress={progress} now={now} />
      )}
      {!isInCourse && view.kind !== 'program-complete' && <RecommendedCourses />}
      <HomeNotesCard className="mt-6" />
      <SummaryRows />
    </>
  );
}
