'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useState } from 'react';

import { Alert } from '@/components/ui/Alert';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';
import {
  BOOKING_NOT_FOUND,
  consultationHref,
  GoTo,
  NotFoundAlert,
  RetryAlert,
  useMemberBooking,
  visitHref,
} from '@/features/consultations';
import { useRequireAccount } from '@/hooks/useRequireAccount';
import { getErrorCode } from '@/lib/api-client';
import { formatClock, formatDay } from '@/lib/dates';

import type { Consent } from '../consent';
import { useDevices } from '../hooks/useDevices';
import { isVisitOver, useCheckIn, useVisitRoom } from '../hooks/useVisitRoom';
import { endedHref } from '../links';
import { CallScreen } from './CallScreen';
import { ConsentStep } from './ConsentStep';
import { DeviceStep } from './DeviceStep';
import { VisitFrame } from './VisitFrame';
import { WaitingRoom } from './WaitingRoom';

const TITLE = 'Your call';

const CHECK_IN_ERRORS: Partial<Record<string, string>> = {
  too_early: 'The waiting room opens 15 minutes before your call. Please try again then.',
  visit_over: 'This visit has ended. If something went wrong, please contact us.',
};

function VisitSkeleton() {
  return (
    <VisitFrame>
      <h1 className="sr-only">{TITLE}</h1>
      <SkeletonGroup label="Loading your call">
        <Skeleton tone="page" className="h-8 w-56" />
        <Skeleton tone="page" className="mt-4 h-10 w-96 max-w-full" />
        <Skeleton tone="page" className="mt-3 h-5 w-72 max-w-full rounded-sm" />
        <Skeleton tone="page" className="mt-6 h-96 rounded-lg" />
      </SkeletonGroup>
    </VisitFrame>
  );
}

/**
 * `/consultations/:id/visit`: consent, camera and mic, the waiting room, then the call. One page,
 * so the camera stays on from step to step. Where the visit stands comes from the API; a refresh
 * only asks for the consent again, then goes back to where they were.
 */
export function VisitScreen({ bookingId }: { bookingId: string }) {
  const router = useRouter();
  const account = useRequireAccount(visitHref(bookingId));
  const isMember = Boolean(account.data);
  const booking = useMemberBooking(bookingId, isMember);
  const visit = useVisitRoom(bookingId, isMember);
  const checkIn = useCheckIn(bookingId);
  const devices = useDevices();
  const [consent, setConsent] = useState<Consent>();
  const [isCheckingDevices, setIsCheckingDevices] = useState(true);
  // Let in: from then on the call decides when it's over, as it knows how long it was.
  const [isInCall, setIsInCall] = useState(false);

  const handleEnd = useCallback(
    (minutes: number | undefined) => router.replace(endedHref(bookingId, minutes)),
    [router, bookingId],
  );

  const failed = [account, booking, visit].find((query) => query.isError && !query.data);
  if (failed) {
    // Cancelled, unpaid or expired: its own page explains.
    if (getErrorCode(failed.error) === 'visit_not_booked') {
      return <GoTo href={consultationHref(bookingId)} />;
    }
    return (
      <VisitFrame className="max-w-160">
        <h1 className="sr-only">{TITLE}</h1>
        {getErrorCode(failed.error) === BOOKING_NOT_FOUND ? (
          <NotFoundAlert />
        ) : (
          <RetryAlert
            title="We couldn't load your call"
            isRetrying={failed.isFetching}
            onRetry={() => void failed.refetch()}
          />
        )}
      </VisitFrame>
    );
  }
  if (!account.data || !booking.data || !visit.data) return <VisitSkeleton />;

  const room = visit.data;
  const { fullName, firstName } = account.data;
  const isOver = isVisitOver(room);

  if (isOver && !isInCall) {
    const href = room.state === 'completed' ? endedHref(bookingId) : consultationHref(bookingId);
    return <GoTo href={href} />;
  }

  if (room.state === 'scheduled' && !room.canCheckIn) {
    return (
      <VisitFrame startsAt={room.startsAt} className="max-w-160">
        <h1 className="text-h2 text-heading md:text-h1">You&apos;re a little early</h1>
        <p className="mt-2 text-body-lg text-muted">
          The waiting room opens {formatDay(room.checkInFrom)} at {formatClock(room.checkInFrom)},
          15 minutes before your call. This page opens by itself when it&apos;s time.
        </p>
        <ButtonLink
          href={consultationHref(bookingId)}
          variant="secondary"
          size="md"
          className="mt-6 px-6"
        >
          Back to your consultation
        </ButtonLink>
      </VisitFrame>
    );
  }

  if (!consent) {
    return (
      <ConsentStep
        room={room}
        onAnswer={(answer) => {
          setConsent(answer);
          // Coming back to a call that's on: straight in.
          if (room.admitted) setIsCheckingDevices(false);
          else void devices.open();
        }}
      />
    );
  }

  function handleDevicesReady(answer: Consent) {
    if (room.state !== 'scheduled') {
      setIsCheckingDevices(false);
      return;
    }
    checkIn.mutate(answer.transcript, { onSuccess: () => setIsCheckingDevices(false) });
  }

  if (isCheckingDevices) {
    return (
      <DeviceStep
        room={room}
        firstName={firstName}
        devices={devices}
        isCheckingIn={checkIn.isPending}
        error={
          checkIn.isError
            ? (CHECK_IN_ERRORS[getErrorCode(checkIn.error) ?? ''] ??
              'Please check your connection and try again.')
            : undefined
        }
        onBack={() => {
          devices.close();
          setConsent(undefined);
        }}
        onReady={() => handleDevicesReady(consent)}
      />
    );
  }

  if (room.admitted && !isInCall) setIsInCall(true);
  if (room.admitted || isInCall) {
    // No preview yet (they came back to the call): the browser's own camera and mic, on.
    const hasPreview = devices.stream !== null || devices.problem !== undefined;
    return (
      <CallScreen
        bookingId={bookingId}
        booking={booking.data}
        room={room}
        media={{
          stream: devices.stream,
          cameraId: devices.cameraId,
          micId: devices.micId,
          isMicOn: hasPreview ? devices.isMicOn : true,
          isCameraOn: hasPreview ? devices.isCameraOn : true,
        }}
        speakerId={devices.speakerId}
        consent={consent}
        onAgreeToRecording={() => setConsent({ ...consent, recording: true })}
        isOver={isOver}
        onEnd={handleEnd}
      />
    );
  }

  return (
    <>
      {visit.isError && (
        <Alert tone="warning" title="We lost the connection" className="fixed top-20 right-6 z-40">
          Trying again. Please keep this page open.
        </Alert>
      )}
      <WaitingRoom
        bookingId={bookingId}
        room={room}
        fullName={fullName}
        devices={devices}
        onSettings={() => setIsCheckingDevices(true)}
      />
    </>
  );
}
