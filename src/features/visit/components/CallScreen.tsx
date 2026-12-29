'use client';

import { useEffect, useState } from 'react';

import { UserIcon, VideoOffIcon } from '@/components/ui/icons';
import type { MemberBooking } from '@/features/consultations';
import { getErrorCode } from '@/lib/api-client';
import { cn } from '@/lib/utils';

import type { CallMedia, CallState } from '../call';
import { isRecordingOn, type Consent } from '../consent';
import { useCall } from '../hooks/useCall';
import { useVisitQuestions } from '../hooks/useVisitRoom';
import type { VisitRoom } from '../schemas';
import { CallHeader, CallToolbar, type CallPanelName } from './CallChrome';
import { LeaveDialog, Reconnecting, RecordingHold, WeakConnectionBanner } from './CallNotices';
import { Connecting } from './Connecting';
import { LiveAudio, LiveVideo, NameTag, SelfView } from './LiveVideo';
import { NotesPanel } from './NotesPanel';
import { QuestionPrompt } from './QuestionPrompt';
import { QuestionsPanel } from './QuestionsPanel';

const MINUTE_MS = 60_000;

/** Whole minutes on the call, at least one. */
const minutesSince = (joinedAt: number | undefined) =>
  joinedAt === undefined ? undefined : Math.max(1, Math.round((Date.now() - joinedAt) / MINUTE_MS));

/** Dr. Dieter's picture, or why there isn't one. */
function DoctorView({ state, name }: { state: CallState; name: string }) {
  const { doctor, isTest } = state;
  if (doctor?.video) return <LiveVideo track={doctor.video} label={name} />;

  const message = isTest
    ? 'This is a test call, so there is no video here.'
    : doctor
      ? `${name}'s camera is off`
      : `Waiting for ${name} to come in…`;
  const Icon = doctor ? VideoOffIcon : UserIcon;
  return (
    <div
      role="status"
      className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center"
    >
      <span className="flex size-20 items-center justify-center rounded-full bg-navy-800">
        <Icon className="size-8" />
      </span>
      <p className="text-body-lg font-semibold">{message}</p>
    </div>
  );
}

type CallScreenProps = {
  bookingId: string;
  booking: MemberBooking;
  room: VisitRoom;
  media: CallMedia;
  speakerId?: string;
  consent: Consent;
  onAgreeToRecording: () => void;
  /** Dr. Dieter ended the visit. */
  isOver: boolean;
  /** Left or ended, with how long they were on it. */
  onEnd: (minutes: number | undefined) => void;
};

/** P2·26–30: joins the room, then the call. */
export function CallScreen({
  bookingId,
  booking,
  room,
  media,
  speakerId,
  consent,
  onAgreeToRecording,
  isOver,
  onEnd,
}: CallScreenProps) {
  const isHeldAtStart = room.recording && !consent.recording;
  const { call, state, error, retry } = useCall(bookingId, {
    ...media,
    isMicOn: media.isMicOn && !isHeldAtStart,
    isCameraOn: media.isCameraOn && !isHeldAtStart,
  });
  const questions = useVisitQuestions(bookingId);
  const [panel, setPanel] = useState<CallPanelName>();
  const [hasCaptions, setHasCaptions] = useState(true);
  const [isLeaving, setIsLeaving] = useState(false);
  const [isAudioOnly, setIsAudioOnly] = useState(false);

  const doctorName = room.clinician.name;
  const isHeld = !consent.recording && isRecordingOn(state, room.recording);
  const hasEnded = isOver || state.status === 'over' || getErrorCode(error) === 'visit_over';

  // Nobody is recorded without agreeing: the moment a recording is on, they can't be seen or heard.
  useEffect(() => {
    if (!isHeld || !call) return;
    call.setMic(false);
    call.setCamera(false);
  }, [isHeld, call]);

  useEffect(() => {
    if (hasEnded) onEnd(minutesSince(state.joinedAt));
  }, [hasEnded, onEnd, state.joinedAt]);

  const hasFailed = error !== undefined || state.status === 'failed';
  if (!call || hasFailed || state.status === 'connecting') {
    return (
      <Connecting
        bookingId={bookingId}
        visitName={booking.visitType.name}
        doctorName={doctorName}
        checks={[
          { label: 'Camera', isOn: media.isCameraOn && !isHeldAtStart },
          { label: 'Mic', isOn: media.isMicOn && !isHeldAtStart },
          { label: 'AI notes', isOn: consent.transcript },
        ]}
        hasFailed={hasFailed && !hasEnded}
        onRetry={retry}
      />
    );
  }

  const unanswered = (questions.data ?? []).filter(
    ({ askedBy, answer }) => askedBy === 'clinician' && answer === null,
  ).length;
  const { doctor } = state;

  return (
    <div className="relative flex h-dvh flex-col bg-navy-900 text-on-brand">
      <CallHeader
        state={state}
        visitName={booking.visitType.shortName}
        doctorName={doctorName}
        minutes={booking.visitType.minutes}
      />
      <div className="flex min-h-0 flex-1 gap-6 px-3 md:px-8">
        <main className="relative min-w-0 flex-1 overflow-hidden rounded-lg bg-navy-950">
          <h1 className="sr-only">Your call with {doctorName}</h1>
          <DoctorView state={state} name={doctorName} />
          {doctor?.audio && <LiveAudio track={doctor.audio} speakerId={speakerId} />}

          <div className="absolute inset-x-3 top-3 flex flex-col items-center gap-2 md:inset-x-6 md:top-6">
            {state.isConnectionWeak && state.status === 'joined' && <WeakConnectionBanner />}
            {unanswered > 0 && panel !== 'questions' && (
              <div role="status">
                <QuestionPrompt doctorName={doctorName} onAnswer={() => setPanel('questions')} />
              </div>
            )}
          </div>

          {doctor && (
            <NameTag
              name={doctor.isSpeaking ? `${doctorName} · speaking` : doctorName}
              isMicOn={!doctor.isMuted}
              className="absolute bottom-3 left-3 md:bottom-6 md:left-6"
            />
          )}
          {hasCaptions && state.caption && (
            <p className="absolute inset-x-4 bottom-40 mx-auto max-w-160 rounded-md bg-navy-950/90 px-4 py-2 text-center text-body-lg md:bottom-20">
              {state.caption}
            </p>
          )}
          <SelfView
            track={state.localVideo}
            isMicOn={state.isMicOn}
            name="You"
            className="absolute right-3 bottom-3 aspect-3/4 w-28 rounded-md border-2 border-on-brand md:right-6 md:bottom-6 md:w-44"
          />
          {(isHeld || state.status === 'reconnecting') && (
            <div
              className={cn(
                'absolute inset-0 z-10 flex justify-center overflow-y-auto p-3',
                // Held, they can still see Dr. Dieter: the card keeps to the corner.
                state.status === 'reconnecting'
                  ? 'items-center bg-navy-950/60'
                  : 'items-end md:justify-start md:p-6',
              )}
            >
              {state.status === 'reconnecting' ? (
                <Reconnecting
                  doctorName={doctorName}
                  isAudioOnly={isAudioOnly}
                  onAudioOnly={() => {
                    call.dropVideo();
                    setIsAudioOnly(true);
                  }}
                />
              ) : (
                <RecordingHold
                  bookingId={bookingId}
                  doctorName={doctorName}
                  onAgree={() => {
                    onAgreeToRecording();
                    call.setMic(true);
                    call.setCamera(true);
                  }}
                />
              )}
            </div>
          )}
        </main>
        <QuestionsPanel
          bookingId={bookingId}
          questions={questions.data ?? []}
          isOpen={panel === 'questions'}
          onClose={() => setPanel(undefined)}
        />
        <NotesPanel
          bookingId={bookingId}
          doctorName={doctorName}
          unanswered={unanswered}
          isOpen={panel === 'notes'}
          onAnswer={() => setPanel('questions')}
          onClose={() => setPanel(undefined)}
        />
      </div>
      <CallToolbar
        state={state}
        reference={room.reference}
        isHeld={isHeld}
        panel={panel}
        unanswered={unanswered}
        hasCaptions={hasCaptions}
        onMic={() => call.setMic(!state.isMicOn)}
        onCamera={() => call.setCamera(!state.isCameraOn)}
        onPanel={(name) => setPanel(panel === name ? undefined : name)}
        onCaptions={() => setHasCaptions(!hasCaptions)}
        onLeave={() => setIsLeaving(true)}
      />
      <LeaveDialog
        isOpen={isLeaving}
        doctorName={doctorName}
        onStay={() => setIsLeaving(false)}
        onLeave={() => onEnd(minutesSince(state.joinedAt))}
      />
    </div>
  );
}
