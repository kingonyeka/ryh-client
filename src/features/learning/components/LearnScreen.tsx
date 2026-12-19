'use client';

import { useState } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { useDisplayCurrency, useProducts } from '@/features/checkout';
import { useCoachingMe } from '@/features/enrollment';
import { useNow } from '@/hooks/useNow';
import { useRequireAccount } from '@/hooks/useRequireAccount';

import { coursePrice } from '../course-price';
import { useCourses, useMyCourses } from '../hooks/useLearning';
import { featuredCourse, learnView, matchesSearch } from '../learn-view';
import type { CourseCard } from '../schemas';
import { CompletedHero } from './CompletedHero';
import { ContinueHero } from './ContinueHero';
import { ExploreSection } from './ExploreSection';
import { LearnSkeleton } from './LearnSkeleton';
import { HowItWorks, StartHero, COURSE_LIST_ID } from './StartHero';
import { LearnHeader } from './LearnHeader';
import { YourCourses } from './YourCourses';

type LearnScreenProps = {
  /** `?q=`: a search typed on another page. */
  initialSearch?: string;
};

/** Learn's Courses (L·A1, L·A7, L·A8): the member's courses, and the catalogue. Coaching has its own place. */
export function LearnScreen({ initialSearch = '' }: LearnScreenProps) {
  const account = useRequireAccount();
  const isSignedIn = Boolean(account.data);
  const catalogue = useCourses(isSignedIn);
  const mine = useMyCourses(isSignedIn);
  const coaching = useCoachingMe({ isEnabled: isSignedIn });
  const products = useProducts();
  const currency = useDisplayCurrency();
  const now = useNow();
  const [search, setSearch] = useState(initialSearch);

  const queries = [catalogue, mine, coaching];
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

    // Members of the program get the Complete Course with it ("Included with coaching").
    const isInProgram = Boolean(coaching.data?.currentEnrolmentId);
    const view = learnView({ catalogue: catalogue.data, mine: mine.data });
    const priceFor = (course: CourseCard) => coursePrice(products.data, course, currency);
    const isSearching = search.trim() !== '';
    const found = <T extends CourseCard>(courses: T[]) =>
      courses.filter((course) => matchesSearch(course, search));
    const showsTop = !isSearching;
    const current = mine.data.continue;
    const yours = view.yours ? found(view.yours.courses) : [];

    return (
      <>
        {showsTop && (
          <div className="mt-8">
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
        <ExploreSection
          id={COURSE_LIST_ID}
          eyebrow={view.explore.eyebrow}
          title={view.explore.title}
          courses={found(view.explore.courses)}
          hasFilters={view.explore.hasFilters}
          isInProgram={isInProgram}
          priceOf={priceFor}
          empty={
            <EmptyCourses search={isSearching ? search : undefined} onClear={() => setSearch('')} />
          }
        />
      </>
    );
  }

  return (
    <main className="flex-1 px-6 pt-8 pb-10 md:px-8 lg:px-20 lg:pt-10">
      <div className="mx-auto w-full max-w-7xl">
        <LearnHeader current="courses" search={{ value: search, onChange: setSearch }} />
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
