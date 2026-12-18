'use client';

import { useState } from 'react';

import doctorPhoto from '@/assets/marketing/about/dr-dieter.jpg';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { Checkbox } from '@/components/ui/Checkbox';
import { ContentImage } from '@/components/ui/ContentImage';
import { LockIcon, MicIcon, MicOffIcon, VideoIcon, VideoOffIcon } from '@/components/ui/icons';
import { TextField } from '@/components/ui/TextField';
import type { ClassLobby as Lobby } from '@/features/enrollment';
import { MicLevel, Pickers, problemTitle, SelfView, type Devices } from '@/features/visit';
import { formatDay, formatTime, formatTimeRange, formatWait } from '@/lib/dates';
import { cn } from '@/lib/utils';

import { COACHING_HREFS, LATER_PAGES } from '../../links';

const NAME_MAX = 40;

const toggleClasses = (isOn: boolean) =>
  cn(
    'flex h-10 press items-center gap-2 rounded-md px-4 text-body-sm font-semibold',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
    isOn ? 'bg-brand-deep text-on-brand' : 'border border-border bg-background text-heading',
  );

/** "Starts in 6 min", "Live now", "Join opens at 7:50 PM ET"… */
function lobbyBadge(lobby: Lobby, now: Date, isOpen: boolean) {
  if (lobby.cancelled) return 'Cancelled';
  if (lobby.state === 'ended') return 'Ended';
  if (Date.parse(lobby.startsAt) <= now.getTime()) return 'Live now';
  const wait = `Starts in ${formatWait(lobby.startsAt, now)}`;
  return isOpen ? wait : `${wait} · join opens at ${formatTime(lobby.joinOpensAt)}`;
}

type ClassLobbyProps = {
  lobby: Lobby;
  devices: Devices;
  now: Date;
  /** "Tolu A.": how they're shown to the cohort. */
  defaultName: string;
  onJoin: (name: string, isCameraOff: boolean) => void;
  isJoining: boolean;
  /** Why "Join class" didn't work. */
  joinError: string | undefined;
};

/** MT·05: the camera and mic, the class, and "Join class". */
export function ClassLobby({
  lobby,
  devices,
  now,
  defaultName,
  onJoin,
  isJoining,
  joinError,
}: ClassLobbyProps) {
  const [name, setName] = useState(defaultName);
  const [isCameraOff, setIsCameraOff] = useState(false);
  const isOver = lobby.cancelled || lobby.state === 'ended';
  const isOpen = !isOver && Date.parse(lobby.joinOpensAt) <= now.getTime();
  const { stream, problem, isMicOn, isCameraOn, hasMic, hasCamera } = devices;
  const replay = LATER_PAGES.replay?.(lobby.id);
  const others = Math.max(0, lobby.classmates.joined - (lobby.you.attended ? 1 : 0));

  return (
    <main className="flex-1 px-6 py-8 md:px-8 lg:px-20 lg:py-12">
      <div className="mx-auto grid w-full max-w-7xl items-start gap-8 lg:grid-cols-[minmax(0,1fr)_27.5rem]">
        <div className="min-w-0">
          <div className="relative">
            <SelfView
              track={isCameraOn && !isCameraOff ? stream?.getVideoTracks()[0] : undefined}
              isMicOn={isMicOn}
              name={`${name.trim() || defaultName} (you)`}
              className="aspect-video w-full rounded-lg"
            />
          </div>
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              disabled={!hasMic}
              aria-pressed={isMicOn}
              onClick={devices.toggleMic}
              className={toggleClasses(isMicOn)}
            >
              {isMicOn ? <MicIcon className="size-4" /> : <MicOffIcon className="size-4" />}
              {isMicOn ? 'Mic on' : 'Mic off'}
            </button>
            <button
              type="button"
              disabled={!hasCamera}
              aria-pressed={isCameraOn}
              onClick={devices.toggleCamera}
              className={toggleClasses(isCameraOn)}
            >
              {isCameraOn ? <VideoIcon className="size-4" /> : <VideoOffIcon className="size-4" />}
              {isCameraOn ? 'Camera on' : 'Camera off'}
            </button>
          </div>
          {problem && (
            <Alert tone="warning" title={problemTitle(problem)} className="mt-4">
              You can still join, but the class won&apos;t see or hear you.
              <Button
                variant="secondary"
                size="sm"
                className="mt-3 flex"
                onClick={() => void devices.open()}
              >
                Try again
              </Button>
            </Alert>
          )}
          {stream && (
            <div className="mt-6">
              <Pickers devices={devices} />
              {hasMic && <MicLevel devices={devices} />}
            </div>
          )}
        </div>

        <section
          aria-labelledby="lobby-title"
          className="rounded-lg border border-border bg-background p-6 md:p-8"
        >
          <p className="inline-block rounded-full bg-error-subtle px-3 py-1 text-caption text-error-strong">
            {lobbyBadge(lobby, now, isOpen)}
          </p>
          <h1 id="lobby-title" className="mt-4 text-h2 text-heading">
            Week {lobby.week} · {lobby.title}
          </h1>
          <p className="mt-3 text-body text-muted">
            {formatDay(lobby.startsAt)} · {formatTimeRange(lobby.startsAt, lobby.endsAt)} · Group
            video call
          </p>
          <div className="mt-5 flex items-center gap-3 rounded-md bg-surface p-3">
            <span className="relative size-10 shrink-0 overflow-hidden rounded-full bg-orange-600">
              <ContentImage
                src={doctorPhoto}
                alt=""
                fill
                sizes="40px"
                className="object-cover object-top"
              />
            </span>
            <div>
              <p className="text-body font-semibold text-heading">{lobby.coach.name}</p>
              <p className="text-caption text-muted">Host · {lobby.coach.title}</p>
            </div>
          </div>
          <p className="mt-4 text-caption text-muted">
            {others > 0
              ? `${others} of ${lobby.classmates.members} classmates already here`
              : `${lobby.classmates.members} classmates in your cohort`}
          </p>

          {isOver ? (
            <Alert
              tone="info"
              title={lobby.cancelled ? 'This class was cancelled' : 'This class has ended'}
              className="mt-6"
            >
              {lobby.cancelled
                ? 'Your coach will let you know when it moves.'
                : 'Every class is recorded. The replay is ready about 2 hours after it ends.'}
              <ButtonLink
                href={
                  !lobby.cancelled && lobby.replay.ready && replay
                    ? replay
                    : COACHING_HREFS.schedule
                }
                variant="secondary"
                size="sm"
                className="mt-3"
              >
                {!lobby.cancelled && lobby.replay.ready && replay
                  ? 'Watch the replay'
                  : 'View schedule'}
              </ButtonLink>
            </Alert>
          ) : (
            <form
              className="mt-6 flex flex-col gap-4"
              onSubmit={(event) => {
                event.preventDefault();
                onJoin(name.trim() || defaultName, isCameraOff);
              }}
            >
              <TextField
                label="Name shown to the class"
                value={name}
                maxLength={NAME_MAX}
                onChange={(event) => setName(event.target.value)}
              />
              <Checkbox
                label="Join with my camera off"
                checked={isCameraOff}
                onChange={(event) => setIsCameraOff(event.target.checked)}
              />
              {joinError && (
                <Alert tone="error" title="We couldn't bring you into the class">
                  {joinError}
                </Alert>
              )}
              <Button
                type="submit"
                variant="primary"
                size="md"
                isFullWidth
                disabled={!isOpen}
                isLoading={isJoining}
              >
                {isOpen ? 'Join class' : `Join opens at ${formatTime(lobby.joinOpensAt)}`}
              </Button>
            </form>
          )}
          {lobby.recorded && (
            <p className="mt-4 flex gap-2 text-caption text-muted">
              <LockIcon className="mt-0.5 size-4 shrink-0" />
              This class is recorded for replays. Only your cohort and care team can watch them.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
