'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import brandMark from '@/assets/portal/brand-mark.png';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { ClockIcon, LockIcon, SpinnerIcon, UsersIcon } from '@/components/ui/icons';
import type { ClassJoin, ClassLobby } from '@/features/enrollment';
import { useElapsed } from '@/features/visit';
import { useBackTarget } from '@/hooks/usePageHistory';
import { cn } from '@/lib/utils';

import type { ClassMedia } from '../../class-call';
import { useClassCall } from '../../hooks/useClass';
import { COACHING_HREFS } from '../../links';
import { HOME_HREF } from '../shared/PlayerBar';
import { ClassPanel, type ClassTab } from './ClassPanel';
import { ClassToolbar, LeaveButton } from './ClassToolbar';
import { LeaveClassDialog } from './LeaveClassDialog';
import { ClassmateStrip, RoomAudio, Stage } from './RoomStage';

const SECONDS = 60;
const pad = (value: number) => String(value).padStart(2, '0');
const clock = (seconds: number) =>
  `${pad(Math.floor(seconds / SECONDS))}:${pad(seconds % SECONDS)}`;

type ClassRoomProps = {
  lobby: ClassLobby;
  join: ClassJoin;
  media: ClassMedia;
  /** The speaker they picked in the lobby (Chrome and Edge). */
  speakerId?: string;
  /** They left, or the class ended. */
  onEnd: () => void;
  /** It couldn't connect: back to the lobby to try again. */
  onRetry: () => void;
};

/** MT·06: the group class on Daily, laid out as designed. */
export function ClassRoom({ lobby, join, media, speakerId, onEnd, onRetry }: ClassRoomProps) {
  const { call, state, error } = useClassCall(join, media);
  const [isPanelOpen, setIsPanelOpen] = useState(true);
  const [tab, setTab] = useState<ClassTab>('chat');
  const [showCaptions, setShowCaptions] = useState(true);
  const elapsed = Math.min(useElapsed(Date.parse(lobby.startsAt)), lobby.minutes * SECONDS);
  const you = state.people.find((person) => person.isYou);
  const host =
    state.people.find((person) => person.isHost) ??
    state.people.find((person) => person.id === state.speakerId && !person.isYou);
  const others = state.people.filter((person) => person !== host);
  const hasFailed = state.status === 'failed' || error !== undefined;
  const router = useRouter();
  const back = useBackTarget({ href: COACHING_HREFS.overview, label: 'Coaching' });
  // Exit and the logo leave the call: they ask first (newest fixes), then go where they said.
  const [leavingTo, setLeavingTo] = useState<string>();
  const [isLeaving, setIsLeaving] = useState(false);

  async function leaveTo(href: string) {
    setIsLeaving(true);
    await call?.close();
    router.push(href);
  }

  useEffect(() => {
    if (state.status === 'over') onEnd();
  }, [state.status, onEnd]);

  /** The toolbar's Chat and Notes: open that side of the panel, or close it when it's showing. */
  function togglePanel(name: 'chat' | 'notes') {
    const isShowing = isPanelOpen && (tab === 'notes') === (name === 'notes');
    setIsPanelOpen(!isShowing);
    if (!isShowing) setTab(name);
  }

  async function leave() {
    await call?.close();
    onEnd();
  }

  return (
    <div className="flex min-h-dvh flex-col bg-brand-deep text-on-brand">
      <header className="flex flex-wrap items-center gap-4 px-4 py-4 md:px-6">
        <button
          type="button"
          aria-label="Home"
          onClick={() => setLeavingTo(HOME_HREF)}
          className="shrink-0 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          <Image src={brandMark} alt="" className="size-9" />
        </button>
        <div className="min-w-0 flex-1 basis-56 md:border-l md:border-on-brand/20 md:pl-4">
          <h1 className="truncate text-body-lg font-bold">
            Week {lobby.week} · {lobby.title}
          </h1>
          <p className="truncate text-caption text-on-brand-muted">
            {lobby.programTitle} · Live class with {lobby.coach.name}
          </p>
        </div>
        <p className="flex items-center gap-2 rounded-md bg-navy-800 px-4 py-2 text-body-sm">
          <ClockIcon className="size-4" />
          <span className="font-semibold">{clock(elapsed)}</span>
          <span className="text-on-brand-muted">/ {clock(lobby.minutes * SECONDS)}</span>
        </p>
        {state.recording === 'on' && (
          <p className="flex items-center gap-2 rounded-md bg-navy-800 px-3 py-2 text-caption">
            <span aria-hidden="true" className="size-2 rounded-full bg-error-600" />
            Recording for replay
          </p>
        )}
        <p className="flex items-center gap-2 rounded-md bg-navy-800 px-3 py-2 text-caption">
          <UsersIcon className="size-4" />
          {state.people.length} in class
        </p>
        <Button
          variant="secondary"
          size="sm"
          aria-label={`Exit to ${back.label}`}
          onClick={() => setLeavingTo(back.href)}
        >
          Exit
        </Button>
      </header>
      <LeaveClassDialog
        isOpen={leavingTo !== undefined}
        isLeaving={isLeaving}
        onStay={() => setLeavingTo(undefined)}
        onLeave={() => leavingTo && void leaveTo(leavingTo)}
      />

      {state.status === 'reconnecting' && (
        <p
          role="status"
          className="mx-4 mb-2 rounded-md bg-warning-subtle px-4 py-2 text-body-sm text-warning-strong md:mx-6"
        >
          Reconnecting… stay on this page.
        </p>
      )}
      {state.isTest && (
        <p
          role="status"
          className="mx-4 mb-2 rounded-md bg-info-subtle px-4 py-2 text-body-sm text-info-strong md:mx-6"
        >
          Test room: classes here have no video service, so you&apos;re on your own.
        </p>
      )}

      {hasFailed ? (
        <div className="mx-auto w-full max-w-120 flex-1 px-6 py-12">
          <Alert tone="error" title="We couldn't connect you to the class">
            Please check your connection and try again.
            <Button variant="secondary" size="md" className="mt-3 flex" onClick={onRetry}>
              Try again
            </Button>
          </Alert>
        </div>
      ) : (
        <div
          className={cn(
            'grid min-h-0 flex-1 gap-4 px-4 pb-4 md:px-6',
            isPanelOpen && 'lg:grid-cols-[minmax(0,1fr)_22.5rem]',
          )}
        >
          <div className="flex min-w-0 flex-col gap-4">
            {state.status === 'connecting' ? (
              <div className="flex min-h-60 flex-1 items-center justify-center gap-3 rounded-lg bg-navy-800 text-body">
                <SpinnerIcon className="size-5 animate-spin" />
                Joining the class…
              </div>
            ) : (
              <Stage focus={host} caption={state.caption} showCaptions={showCaptions} />
            )}
            <ClassmateStrip people={others} />
          </div>
          <ClassPanel
            sessionId={lobby.id}
            tab={tab}
            onTab={setTab}
            isOpen={isPanelOpen}
            messages={state.messages}
            people={state.people}
            onSend={(text) => call?.sendChat(text)}
            onLowerHand={() => call?.setHand(false)}
            className="h-120 text-heading lg:h-auto"
          />
        </div>
      )}

      <footer className="flex flex-col gap-4 px-4 pb-6 md:px-6 lg:flex-row lg:items-center lg:justify-between">
        <p className="flex items-center gap-3 text-caption">
          <span className="flex size-10 items-center justify-center rounded-md bg-navy-800">
            <LockIcon className="size-4" />
          </span>
          <span>
            <span className="block font-semibold">Private to your cohort</span>
            <span className="text-on-brand-muted">Replay ready about 2 hours after class</span>
          </span>
        </p>
        <ClassToolbar
          isMicOn={state.isMicOn}
          isCameraOn={state.isCameraOn}
          isHandUp={you?.handSince !== null && you?.handSince !== undefined}
          isChatOpen={isPanelOpen && tab !== 'notes'}
          isNotesOpen={isPanelOpen && tab === 'notes'}
          showCaptions={showCaptions}
          onMic={() => call?.setMic(!state.isMicOn)}
          onCamera={() => call?.setCamera(!state.isCameraOn)}
          onHand={() => call?.setHand(you?.handSince === null)}
          onReact={(emoji) => call?.react(emoji)}
          onChat={() => togglePanel('chat')}
          onNotes={() => togglePanel('notes')}
          onCaptions={() => setShowCaptions((value) => !value)}
        />
        <div className="flex justify-center lg:justify-end">
          <LeaveButton onLeave={() => void leave()} />
        </div>
      </footer>
      <RoomAudio people={state.people} speakerId={speakerId} />
    </div>
  );
}
