'use client';

import { useId, useState, type ReactNode } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { CHECKOUT_CURRENCY, formatPrice, priceOf, useProducts } from '@/features/checkout';
import { PROGRAM_SLUG, useCoachingMe, useEnrolment, useProgram } from '@/features/enrollment';
import { useNow } from '@/hooks/useNow';
import { useRequireAccount } from '@/hooks/useRequireAccount';
import { formatDayAndMonth } from '@/lib/dates';

import { coursePrice } from '../course-price';
import { useCourses, useMyCourses } from '../hooks/useLearning';
import { COURSE_TABS, featuredCourse, learnView, matchesSearch } from '../learn-view';
import type { CourseCard, MyCourses } from '../schemas';
import { ExploreSection } from './ExploreSection';
import { CoachingPitch, MemberCoaching } from './learn/CoachingBand';
import { CourseTabs, type TabContext } from './learn/CourseTabs';
import { JustCompletedBand } from './learn/JustCompletedBand';
import { StreakBar } from './learn/StreakBar';
import { LearnHeader } from './LearnHeader';
import { LearnSkeleton } from './LearnSkeleton';
import { COURSE_LIST_ID, StartHero } from './StartHero';

type LearnScreenProps = {
  /** `?q=`: a search typed on another page. */
  initialSearch?: string;
  /** `?view=courses`: the Courses chip, without the coaching card. */
  isCoursesOnly?: boolean;
};

function LearnSection({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children: ReactNode;
}) {
  const titleId = useId();
  return (
    <section aria-labelledby={titleId} className="mt-10">
      <p className="text-overline text-accent uppercase">{eyebrow}</p>
      <h2 id={titleId} className="mt-2 text-h2 text-heading">
        {title}
      </h2>
      {children}
    </section>
  );
}

/** The member's courses with only those that match the search. */
function searched(mine: MyCourses, search: string): MyCourses {
  if (!search.trim()) return mine;
  const keep = <T extends CourseCard>(list: T[]) => list.filter((c) => matchesSearch(c, search));
  const inProgress = keep(mine.inProgress);
  const completed = keep(mine.completed);
  const notStarted = keep(mine.notStarted);
  const counts = {
    inProgress: inProgress.length,
    completed: completed.length,
    notStarted: notStarted.length,
  };
  return { ...mine, inProgress, completed, notStarted, counts, justCompleted: null };
}

/** Learn (LV·01–08): the streak, coaching, the member's courses in tabs, and the rest to explore. */
export function LearnScreen({ initialSearch = '', isCoursesOnly = false }: LearnScreenProps) {
  const account = useRequireAccount();
  const isSignedIn = Boolean(account.data);
  const catalogue = useCourses(isSignedIn);
  const mine = useMyCourses(isSignedIn);
  const coaching = useCoachingMe({ isEnabled: isSignedIn });
  const enrolmentId = isCoursesOnly ? undefined : (coaching.data?.currentEnrolmentId ?? undefined);
  const enrolment = useEnrolment(enrolmentId);
  const program = useProgram();
  const products = useProducts();
  const currency = CHECKOUT_CURRENCY;
  const now = useNow();
  const [search, setSearch] = useState(initialSearch);

  const queries = [catalogue, mine, coaching, enrolment];
  const hasFailed = queries.some((query) => query.isLoadingError);
  const isLoading = account.isPending || queries.some((query) => query.isLoading) || !now;

  function content() {
    if (hasFailed) {
      return (
        <Alert tone="error" title="We couldn't load your courses" className="mt-8">
          Please check your connection and try again.
          <Button
            variant="secondary"
            size="md"
            className="mt-3 flex"
            onClick={() => queries.filter((q) => q.isLoadingError).forEach((q) => void q.refetch())}
          >
            Try again
          </Button>
        </Alert>
      );
    }
    if (isLoading || !catalogue.data || !mine.data || !now) return <LearnSkeleton />;

    const isSearching = search.trim() !== '';
    const view = learnView({ catalogue: catalogue.data, mine: searched(mine.data, search) });
    const priceFor = (course: CourseCard) => coursePrice(products.data, course, currency);
    const member = enrolment.data;
    const showsCoaching = !isCoursesOnly && !isSearching;
    const explore = view.explore.filter((course) => matchesSearch(course, search));
    const suggestions = explore.filter((course) => course.freePreviews > 0);
    const programPrice = priceOf(products.data ?? [], PROGRAM_SLUG, currency);
    const startsOn = program.data?.nextCohort?.startsOn ?? program.data?.nextSignupsCohortStartsOn;
    const done = isSearching ? undefined : view.justCompleted;
    const context: TabContext = {
      view,
      program: member && {
        week: member.progress.week,
        of: member.progress.of,
        title: member.program.title,
      },
      browseHref: `#${COURSE_LIST_ID}`,
      featured: featuredCourse(catalogue.data),
      suggestions,
      certificatesEarned: mine.data.certificatesEarned ?? 0,
    };
    const band = done && (
      <JustCompletedBand
        done={done}
        suggestions={suggestions}
        priceOf={priceFor}
        coachingNote={
          showsCoaching && !member
            ? startsOn
              ? `Next group starts ${formatDayAndMonth(startsOn)}`
              : 'Weekly classes with Dr. Dieter'
            : undefined
        }
      />
    );
    const isEmptySearch =
      isSearching && explore.length === 0 && COURSE_TABS.every((tab) => view.counts[tab] === 0);

    if (isEmptySearch) {
      return (
        <div className="mt-8">
          <EmptyCourses search={search} onClear={() => setSearch('')} />
        </div>
      );
    }

    return (
      <>
        {!isSearching && (
          <StreakBar
            streakDays={mine.data.streakDays ?? 0}
            thisWeek={mine.data.thisWeek}
            certificatesEarned={mine.data.certificatesEarned ?? 0}
          />
        )}
        {view.isNew && !isSearching && (
          <div className="mt-8">
            <StartHero featured={context.featured} />
          </div>
        )}
        {done?.isOnTop && <div className="mt-8">{band}</div>}
        {showsCoaching && member && (
          <LearnSection
            eyebrow="Your coaching"
            title={`Your Live Coaching with ${member.program.coach.name}`}
          >
            <div className="mt-8">
              <MemberCoaching enrolment={member} now={now} />
            </div>
          </LearnSection>
        )}
        <LearnSection eyebrow="Your courses" title={view.yoursTitle}>
          <CourseTabs
            // A search starts the tabs afresh, on the first with a match.
            key={isSearching ? `search-${view.defaultTab}` : 'tabs'}
            context={context}
            defaultTab={view.defaultTab}
          />
        </LearnSection>
        {done && !done.isOnTop && (
          <LearnSection
            eyebrow="Just completed"
            title={`Nice work, ${account.data?.firstName ?? 'you'}`}
          >
            <div className="mt-8">{band}</div>
          </LearnSection>
        )}
        {showsCoaching && !member && (
          <LearnSection eyebrow="Live coaching" title="Go further with live coaching">
            <div className="mt-8">
              <CoachingPitch
                program={program.data}
                price={programPrice && formatPrice(programPrice.unitAmount, programPrice.currency)}
              />
            </div>
          </LearnSection>
        )}
        <ExploreSection
          id={COURSE_LIST_ID}
          courses={explore}
          priceOf={priceFor}
          empty={
            <EmptyCourses
              search={isSearching ? search : undefined}
              hasCourses={catalogue.data.length > 0}
              onClear={() => setSearch('')}
            />
          }
        />
      </>
    );
  }

  return (
    <main className="flex-1 px-6 pt-8 pb-10 md:px-8 lg:px-page lg:pt-10">
      <div className="w-full">
        <LearnHeader
          current={isCoursesOnly ? 'courses' : 'all'}
          search={{ value: search, onChange: setSearch }}
        />
        {content()}
      </div>
    </main>
  );
}

type EmptyCoursesProps = {
  search: string | undefined;
  /** False when nothing is published yet. */
  hasCourses?: boolean;
  onClear: () => void;
};

function EmptyCourses({ search, hasCourses = true, onClear }: EmptyCoursesProps) {
  return (
    <div className="rounded-lg border border-border bg-background px-6 py-10 text-center">
      {search ? (
        <>
          <p className="text-body font-semibold text-heading">No courses match “{search}”</p>
          <Button variant="secondary" size="sm" className="mt-4" onClick={onClear}>
            Clear search
          </Button>
        </>
      ) : (
        <>
          <p className="text-body font-semibold text-heading">
            {hasCourses ? 'You have every course' : 'Courses are on their way'}
          </p>
          <p className="mt-1 text-body-sm text-muted">
            Dr. Dieter&apos;s team is putting new ones together.
          </p>
        </>
      )}
    </div>
  );
}
