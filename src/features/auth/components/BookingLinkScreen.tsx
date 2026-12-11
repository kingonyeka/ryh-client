'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { ShieldIcon } from '@/components/ui/icons';
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';
import { getErrorCode } from '@/lib/api-client';
import type { SessionUser } from '@/lib/auth';

import { BOOKING_LINK_ERROR } from '../booking-link-errors';
import { useBookingLink } from '../hooks/useBookingLink';
import type { BookingLinkChallenge } from '../types';
import { BookingLinkCard } from './BookingLinkCard';
import { BookingLinkCodeForm, CODE_LENGTH } from './BookingLinkCodeForm';
import { BookingLinkDone } from './BookingLinkDone';
import { BookingLinkExpired } from './BookingLinkExpired';

const DASHBOARD_HREF = '/home';
const FOOTNOTE = 'Opened from your secure email link · Never share this code';

/**
 * `/auth/booking-link?token=` (the "You're booked" email): 16 confirm with a code, 16b with a
 * password, 16c all set, 51 expired.
 */
export function BookingLinkScreen() {
  const router = useRouter();
  const token = useSearchParams().get('token') ?? undefined;
  const link = useBookingLink(token);
  const [resent, setResent] = useState<BookingLinkChallenge>();
  const [signedInUser, setSignedInUser] = useState<SessionUser>();
  const challenge = resent ?? link.data;

  if (signedInUser) return <BookingLinkDone user={signedInUser} />;
  if (!token || getErrorCode(link.error) === BOOKING_LINK_ERROR.linkExpired) {
    return <BookingLinkExpired />;
  }

  const sentBy = challenge?.channel === 'email' ? 'emailed' : 'texted';
  return (
    <BookingLinkCard
      icon={ShieldIcon}
      tone="orange"
      title="Confirm it's you"
      description={
        challenge ? (
          <p>
            {`Enter the 6-digit code we ${sentBy} to `}
            <strong className="font-bold text-heading">{challenge.destination}</strong>.
          </p>
        ) : (
          <p>We&apos;re sending you a 6-digit code.</p>
        )
      }
      footnote={FOOTNOTE}
    >
      {link.isError && (
        <Alert tone="error" title="We couldn't send your code" className="mt-7">
          <p>Please check your connection and try again.</p>
          <Button
            variant="secondary"
            size="sm"
            className="mt-3"
            onClick={() => void link.refetch()}
          >
            Try again
          </Button>
        </Alert>
      )}
      {!challenge && !link.isError && (
        <SkeletonGroup label="Sending your code" className="mt-7">
          <Skeleton className="h-5 w-40 rounded-sm" />
          <div className="mt-2 flex gap-3">
            {Array.from({ length: CODE_LENGTH }, (_, index) => (
              <Skeleton key={index} className="h-14 flex-1" />
            ))}
          </div>
          <Skeleton className="mt-3 h-4 w-48 rounded-sm" />
          <Skeleton className="mt-7 h-12 w-full" />
        </SkeletonGroup>
      )}
      {challenge && (
        <BookingLinkCodeForm
          challenge={challenge}
          onChallengeChange={setResent}
          onSignedIn={(session, passwordSet) => {
            if (passwordSet) setSignedInUser(session.user);
            else router.push(DASHBOARD_HREF);
          }}
        />
      )}
    </BookingLinkCard>
  );
}
