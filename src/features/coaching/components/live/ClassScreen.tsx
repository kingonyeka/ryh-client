'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';
import type { ClassJoin } from '@/features/enrollment';
import { HelpLink } from '@/features/checkout';
import { useDevices } from '@/features/visit';
import { useNow } from '@/hooks/useNow';
import { getErrorCode } from '@/lib/api-client';
import { formatTime } from '@/lib/dates';

import type { ClassMedia } from '../../class-call';
import { useClassLobby, useJoinClass } from '../../hooks/useClass';
import { useCoaching } from '../../hooks/useCoaching';
import { classEndedHref, COACHING_HREFS } from '../../links';
import { ExitLink } from '../shared/ExitLink';
import { PlayerBar } from '../shared/PlayerBar';
import { ClassLobby } from './ClassLobby';
import { ClassRoom } from './ClassRoom';

/** What "Join class" said no with (409s), in words. */
function joinProblem(error: unknown, joinOpensAt: string) {
  switch (getErrorCode(error)) {
    case 'class_not_open':
      return `You can join from ${formatTime(joinOpensAt)}, 10 minutes before the class.`;
    case 'class_over':
      return 'This class has ended. Watch the replay in about 2 hours.';
    case 'class_cancelled':
      return 'This class was cancelled.';
    case 'enrolment_paused':
      return 'Your place is paused: a monthly payment didn’t go through.';
    default:
      return 'Please check your connection and try again.';
  }
}

/** A live class: the lobby (MT·05), then the class itself (MT·06). */
export function ClassScreen({ sessionId }: { sessionId: string }) {
  const router = useRouter();
  const now = useNow();
  const coaching = useCoaching();
  const lobby = useClassLobby(sessionId, Boolean(coaching.enrolmentId));
  const join = useJoinClass(sessionId);
  const devices = useDevices();
  const [room, setRoom] = useState<{ join: ClassJoin; media: ClassMedia }>();
  const isOutsider = !coaching.isLoading && !coaching.hasFailed && !coaching.enrolmentId;
  const { open } = devices;

  useEffect(() => {
    if (isOutsider) router.replace(COACHING_HREFS.overview);
  }, [isOutsider, router]);

  // The camera and mic are asked for once, when the lobby opens. Not for a class that's over:
  // "Replay ready" notifications link here too.
  const canStillJoin = lobby.data && !lobby.data.cancelled && lobby.data.state !== 'ended';
  const hasOpened = useRef(false);
  useEffect(() => {
    if (!canStillJoin || hasOpened.current) return;
    hasOpened.current = true;
    void open();
  }, [canStillJoin, open]);

  const handleEnd = useCallback(() => router.push(classEndedHref(sessionId)), [router, sessionId]);

  const me = coaching.enrolment.data?.members.find((member) => member.you);
  const defaultName = me?.name ?? coaching.account.data?.firstName ?? 'Member';

  if (room && lobby.data) {
    return (
      <ClassRoom
        lobby={lobby.data}
        join={room.join}
        media={room.media}
        speakerId={devices.speakerId}
        onEnd={handleEnd}
        onRetry={() => setRoom(undefined)}
      />
    );
  }

  function content() {
    if (lobby.isLoadingError || coaching.hasFailed) {
      return (
        <div className="mx-auto w-full max-w-120 px-6 py-12">
          <Alert tone="error" title="We couldn't load the class">
            Please check your connection and try again.
            <Button
              variant="secondary"
              size="md"
              className="mt-3 flex"
              onClick={() => (coaching.hasFailed ? coaching.retry() : void lobby.refetch())}
            >
              Try again
            </Button>
          </Alert>
        </div>
      );
    }
    if (!lobby.data || !now) {
      return (
        <SkeletonGroup
          label="Loading the class"
          className="grid w-full gap-8 px-6 py-8 md:px-8 lg:grid-cols-[minmax(0,1fr)_27.5rem] lg:px-page lg:py-12"
        >
          <Skeleton tone="page" className="aspect-video w-full" />
          <Skeleton className="h-120 w-full" />
        </SkeletonGroup>
      );
    }
    const data = lobby.data;
    return (
      <ClassLobby
        lobby={data}
        devices={devices}
        now={now}
        defaultName={defaultName}
        isJoining={join.isPending}
        joinError={join.isError ? joinProblem(join.error, data.joinOpensAt) : undefined}
        onJoin={(name, isCameraOff) =>
          join.mutate(name, {
            onSuccess: (details) =>
              setRoom({
                join: details,
                media: {
                  stream: devices.stream,
                  cameraId: devices.cameraId,
                  micId: devices.micId,
                  isMicOn: devices.isMicOn,
                  isCameraOn: devices.isCameraOn && !isCameraOff,
                  name,
                },
              }),
          })
        }
      />
    );
  }

  return (
    <>
      <PlayerBar
        title={lobby.data ? `Week ${lobby.data.week} live class` : 'Live class'}
        subtitle={lobby.data?.programTitle ?? 'Coaching'}
        action={
          <div className="flex shrink-0 items-center gap-3">
            <HelpLink className="flex" />
            <ExitLink fallback={{ href: COACHING_HREFS.overview, label: 'Coaching' }} />
          </div>
        }
      />
      {content()}
    </>
  );
}
