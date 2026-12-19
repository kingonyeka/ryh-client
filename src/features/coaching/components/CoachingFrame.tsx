'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { LearnHeader } from '@/features/learning';

import { useCoaching } from '../hooks/useCoaching';
import { COACHING_HREFS } from '../links';
import { CoachingSkeleton } from './CoachingSkeleton';
import { ProgramHeader } from './ProgramHeader';

const PAUSED = 'paused';

/** A missed instalment pauses the place (not designed). */
function PausedBanner() {
  return (
    <Alert tone="warning" title="Your place is paused" className="mt-6">
      A monthly payment didn&apos;t go through. Pay it to get back into classes, assignments,
      quizzes and replays.
      <ButtonLink href={COACHING_HREFS.payments} variant="secondary" size="sm" className="mt-3">
        Pay now
      </ButtonLink>
    </Alert>
  );
}

/**
 * Learn's coaching place (CE·01, MT·02–17): the Learn header, then, for members, the program's
 * card with its tabs. Someone who isn't in the program only has the first page.
 */
export function CoachingFrame({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const coaching = useCoaching();
  const enrolment = coaching.enrolment.data;
  const isOutsider = !coaching.isLoading && !coaching.hasFailed && !coaching.enrolmentId;
  const isTab = pathname !== COACHING_HREFS.overview;

  useEffect(() => {
    // The tabs are the member's; anyone else goes to the program's first page.
    if (isOutsider && isTab) router.replace(COACHING_HREFS.overview);
  }, [isOutsider, isTab, router]);

  function content() {
    if (coaching.hasFailed) {
      return (
        <Alert tone="error" title="We couldn't load your coaching" className="mt-8">
          Please check your connection and try again.
          <Button variant="secondary" size="md" className="mt-3 flex" onClick={coaching.retry}>
            Try again
          </Button>
        </Alert>
      );
    }
    if (coaching.isLoading || (isOutsider && isTab)) return <CoachingSkeleton />;
    if (!enrolment) return children;
    return (
      <>
        <ProgramHeader enrolment={enrolment} />
        {enrolment.status === PAUSED && <PausedBanner />}
        <div className="mt-6">{children}</div>
      </>
    );
  }

  return (
    <main className="flex-1">
      {/* Coaching sits on a navy band, so it reads apart from the courses (feedback round 5). */}
      <div className="bg-brand-deep px-6 pt-8 pb-10 md:px-8 lg:px-20 lg:pt-10">
        <div className="mx-auto w-full max-w-7xl">
          <LearnHeader current="coaching" isOnBrand />
        </div>
      </div>
      <div className="px-6 pb-10 md:px-8 lg:px-20">
        <div className="mx-auto w-full max-w-7xl">{content()}</div>
      </div>
    </main>
  );
}
