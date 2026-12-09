'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { useAccount } from '@/hooks/useAccount';
import { getErrorCode } from '@/lib/api-client';

import {
  ASSESSMENT_ERROR,
  ASSESSMENT_ERROR_MESSAGES,
  getAssessmentErrorKind,
} from '../assessment-errors';
import { useAnalysingSteps } from '../hooks/useAnalysingSteps';
import { useAssessment } from '../hooks/useAssessmentData';
import { useAssessmentSession } from '../hooks/useAssessmentSession';
import { useProfile } from '../hooks/useProfile';
import { profileQueryKey } from '../query-keys';
import { ASSESSMENT_HREF, REVIEW_HREF } from '../questions';
import type { Profile } from '../schemas';

import { Analysing } from './Analysing';
import { DriverInsights } from './DriverInsights';
import { ScreenMessage, START_AGAIN } from './AssessmentLoader';
import { GoalReadiness } from './GoalReadiness';
import { LockedDrivers } from './LockedDrivers';
import { ProfileBanners } from './ProfileBanners';
import { ProfileHeader } from './ProfileHeader';
import { ProfileSummary } from './ProfileSummary';

function ProfileView({ profile, firstName }: { profile: Profile; firstName?: string }) {
  const isLocked = profile.drivers.some((driver) => driver.score === null);

  return (
    <div className="px-6 pt-8 pb-16 md:px-8 md:pt-12 lg:px-20">
      <div className="mx-auto max-w-320">
        <ProfileHeader
          stage={profile.stage}
          answered={profile.answered}
          total={profile.total}
          firstName={firstName}
        />
        <section
          aria-label="Your score"
          className="mt-8 overflow-hidden rounded-lg border border-border bg-background"
        >
          <ProfileSummary
            score={profile.score}
            maxScore={profile.maxScore}
            level={profile.level}
            scale={profile.scale}
          />
          {isLocked ? (
            <LockedDrivers />
          ) : (
            <DriverInsights drivers={profile.drivers} standsOut={profile.standsOut} />
          )}
        </section>
        <div className="mt-8">
          <GoalReadiness primaryGoal={profile.primaryGoal} readiness={profile.readiness} />
        </div>
        {profile.banners.length > 0 && (
          <div className="mt-8">
            <ProfileBanners banners={profile.banners} />
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * P2·09b → P2·10: scores the answers if they haven't been (one submit path), shows "Analysing"
 * meanwhile, then the profile.
 */
export function ProfileScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const session = useAssessmentSession();
  const account = useAccount();
  const assessment = useAssessment(session.assessmentId, session.isReady);
  const profile = useProfile(session.assessmentId, session.isReady);
  const hasNoAssessment = session.isReady && !session.assessmentId;

  // Coming back to a profile that's already loaded skips the steps.
  const [wasLoaded] = useState(
    () => queryClient.getQueryData(profileQueryKey(session.assessmentId ?? '')) !== undefined,
  );
  const steps = useAnalysingSteps({ isLoaded: profile.isSuccess, isSkipped: wasLoaded });

  useEffect(() => {
    if (hasNoAssessment) router.replace(ASSESSMENT_HREF);
  }, [hasNoAssessment, router]);

  if (profile.isError) {
    const code = getErrorCode(profile.error);
    if (code === ASSESSMENT_ERROR.nothingAnswered) {
      return (
        <ScreenMessage
          tone="info"
          title="Answer at least one question first"
          body="Your profile is worked out from your answers. Pick up where you left off: it takes under 2 minutes."
          action={
            <ButtonLink href={REVIEW_HREF} variant="secondary" size="md">
              Back to your answers
            </ButtonLink>
          }
        />
      );
    }
    if (getAssessmentErrorKind(profile.error) === 'expired') {
      return (
        <ScreenMessage tone="error" {...ASSESSMENT_ERROR_MESSAGES.expired} action={START_AGAIN} />
      );
    }
    return (
      <ScreenMessage
        tone="error"
        title="We couldn't build your profile"
        body="Your answers are saved. Please check your connection and try again."
        action={
          <Button variant="secondary" size="md" onClick={() => void profile.refetch()}>
            Try again
          </Button>
        }
      />
    );
  }

  if (!profile.data || !steps.isFinished) {
    return (
      <Analysing
        doneSteps={steps.doneSteps}
        firstName={account.data?.firstName}
        answeredCount={assessment.data?.progress.answered}
      />
    );
  }

  return <ProfileView profile={profile.data} firstName={account.data?.firstName} />;
}
