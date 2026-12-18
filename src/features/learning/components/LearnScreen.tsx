'use client';

import { useState } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { SearchField } from '@/components/ui/SearchField';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { formatPrice, priceOf, useDisplayCurrency, useProducts } from '@/features/checkout';
import { PROGRAM_SLUG, useCoachingMe, useEnrolment, useProgram } from '@/features/enrollment';
import { useNow } from '@/hooks/useNow';
import { useRequireAccount } from '@/hooks/useRequireAccount';

import { coursePrice } from '../course-price';
import { useCourses, useMyCourses } from '../hooks/useLearning';
import { featuredCourse, learnView, matchesSearch, type LearnScope } from '../learn-view';
import type { CourseCard } from '../schemas';
import { CoachingCard } from './CoachingCard';
import { CompletedHero } from './CompletedHero';
import { ContinueHero } from './ContinueHero';
import { ExploreSection, type ProgramOffer } from './ExploreSection';
import { LearnSkeleton } from './LearnSkeleton';
import { HowItWorks, StartHero, COURSE_LIST_ID } from './StartHero';
import { YourCourses } from './YourCourses';

const TITLE_ID = 'learn-title';
const SCOPES = [
  { value: 'all', label: 'All' },
  { value: 'coaching', label: 'Coaching' },
  { value: 'courses', label: 'Courses' },
] as const;

/** Learn (L·A1, L·A7, L·A8, L·M1, L·M2): the member's courses and coaching, and the catalogue. */
export function LearnScreen() {
  const account = useRequireAccount();
  const isSignedIn = Boolean(account.data);
  const catalogue = useCourses(isSignedIn);
  const mine = useMyCourses(isSignedIn);
  const coaching = useCoachingMe({ isEnabled: isSignedIn });
  const enrolment = useEnrolment(coaching.data?.currentEnrolmentId ?? undefined);
  const products = useProducts();
  const program = useProgram();
  const currency = useDisplayCurrency();
  const now = useNow();
  const [search, setSearch] = useState('');
  const [scope, setScope] = useState<LearnScope>('all');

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

    const isInProgram = Boolean(enrolment.data);
    const view = learnView({ catalogue: catalogue.data, mine: mine.data, isInProgram });
    const priceFor = (course: CourseCard) => coursePrice(products.data, course, currency);
    const programPrice = priceOf(products.data, PROGRAM_SLUG, currency);
    const offer: ProgramOffer | undefined =
      isInProgram || !program.data
        ? undefined
        : {
            title: program.data.title,
            meta: '12 weeks · live classes with Dr. Dieter',
            price: programPrice && formatPrice(programPrice.unitAmount, programPrice.currency),
          };
    const isSearching = search.trim() !== '';
    const found = <T extends CourseCard>(courses: T[]) =>
      courses.filter((course) => matchesSearch(course, search));
    const showsCourses = scope !== 'coaching';
    const showsTop = !isSearching && (view.top === 'coaching' ? scope !== 'courses' : showsCourses);
    const current = mine.data.continue;
    const yours = view.yours && showsCourses ? found(view.yours.courses) : [];

    return (
      <>
        {showsTop && (
          <div className="mt-8">
            {view.top === 'coaching' && enrolment.data && (
              <>
                <p className="text-overline text-accent uppercase">Your coaching</p>
                <h2 className="mt-2 mb-8 text-h2 text-heading">
                  Your live coaching with Dr. Dieter
                </h2>
                <CoachingCard enrolment={enrolment.data} now={now} />
              </>
            )}
            {view.top === 'continue' && current && (
              <ContinueHero
                current={current}
                course={catalogue.data.find((course) => course.id === current.course.id)}
              />
            )}
            {view.top === 'completed' && view.certificate && (
              <CompletedHero
                certificate={view.certificate}
                course={mine.data.completed.find((c) => c.certificate?.id === view.certificate?.id)}
              />
            )}
            {view.top === 'start' && (
              <>
                <StartHero featured={featuredCourse(catalogue.data)} />
                <HowItWorks />
              </>
            )}
          </div>
        )}
        {view.yours && yours.length > 0 && (
          <YourCourses
            eyebrow={view.yours.eyebrow}
            title={view.yours.title}
            courses={yours}
            isInProgram={isInProgram}
            pairsWell={isSearching ? undefined : view.pairsWell}
            pairsWellPrice={view.pairsWell && priceFor(view.pairsWell)}
          />
        )}
        {(showsCourses || offer) && (
          <ExploreSection
            id={COURSE_LIST_ID}
            eyebrow={view.explore.eyebrow}
            title={view.explore.title}
            courses={showsCourses ? found(view.explore.courses) : []}
            program={scope !== 'courses' && !isSearching ? offer : undefined}
            hasFilters={view.explore.hasFilters}
            isInProgram={isInProgram}
            priceOf={priceFor}
            empty={
              <EmptyCourses
                search={isSearching ? search : undefined}
                onClear={() => setSearch('')}
              />
            }
          />
        )}
      </>
    );
  }

  return (
    <main className="flex-1 px-6 pt-8 pb-10 md:px-8 lg:px-20 lg:pt-10">
      <div className="mx-auto w-full max-w-7xl">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <h1 id={TITLE_ID} className="text-h1-mobile text-heading md:text-h1">
            Learn
          </h1>
          <div className="flex flex-col gap-3 md:flex-row">
            <SearchField
              label="Search for courses"
              placeholder="Search for courses"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="md:w-48"
              inputClassName="h-12"
            />
            <SegmentedControl
              name="learn-scope"
              labelledBy={TITLE_ID}
              options={SCOPES}
              value={scope}
              onChange={setScope}
              tone="solid"
              className="self-start"
            />
          </div>
        </div>
        {content()}
      </div>
    </main>
  );
}

type EmptyCoursesProps = { search: string | undefined; onClear: () => void };

function EmptyCourses({ search, onClear }: EmptyCoursesProps) {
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
          <p className="text-body font-semibold text-heading">Courses are on their way</p>
          <p className="mt-1 text-body-sm text-muted">
            Dr. Dieter&apos;s team is putting the first ones together.
          </p>
        </>
      )}
    </div>
  );
}
