'use client';

import { useId, useState } from 'react';

import doctorImage from '@/assets/marketing/about/dr-dieter.jpg';
import { AccordionPanel } from '@/components/ui/Accordion';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { ContentImage } from '@/components/ui/ContentImage';
import {
  ChevronDownIcon,
  ClipboardPulseIcon,
  ClockIcon,
  GearIcon,
  LogOutIcon,
  MessageIcon,
  ShieldIcon,
} from '@/components/ui/icons';
import { consultationHref } from '@/features/consultations';
import { formatTime } from '@/lib/dates';
import { formatCountdown } from '@/hooks/useCountdown';
import { cn } from '@/lib/utils';

import type { Devices } from '../hooks/useDevices';
import { useElapsed } from '../hooks/useElapsed';
import { useVisitQuestions } from '../hooks/useVisitRoom';
import type { VisitRoom } from '../schemas';
import { AskedQuestions, AskQuestion } from './AskQuestion';
import { CONTROL_CLASSES, PreviewControls } from './DeviceParts';
import { SelfView } from './LiveVideo';
import { VisitFrame } from './VisitFrame';

const MINUTE_MS = 60_000;
const CARD_CLASSES = 'rounded-lg border border-border bg-background p-5 md:p-6';

const TIPS = [
  'Find a quiet, bright spot, with the light in front of you.',
  'Keep a list of your medicines and supplements close by.',
  'Have your latest weight and any recent test results ready.',
  'Write down the one thing you most want to leave with.',
];

/** P2·24, P2·25: how long to wait, and whether Dr. Dieter is late. */
function DoctorCard({ room }: { room: VisitRoom }) {
  const { clinician, startsAt } = room;
  const late = clinician.runningLateMinutes;

  return (
    <section aria-label="Your call" className={CARD_CLASSES}>
      <div className="flex items-center gap-4">
        <span className="relative size-20 shrink-0 overflow-hidden rounded-full">
          <ContentImage
            src={doctorImage}
            alt=""
            fill
            sizes="80px"
            className="object-cover object-top"
          />
        </span>
        <div role="status">
          <p
            className={cn('text-caption font-bold', late ? 'text-warning-800' : 'text-success-800')}
          >
            {late ? 'Running late' : "You're in the waiting room"}
          </p>
          <h1 className="mt-1 text-h3 text-heading md:text-h1-mobile">
            {late
              ? `New start: about ${formatTime(new Date(Date.parse(startsAt) + late * MINUTE_MS).toISOString())}`
              : `${clinician.name} will let you in shortly`}
          </h1>
        </div>
      </div>
      {late ? (
        <p className="mt-4 text-body text-muted">
          Sorry for the wait. You&apos;re still next in line, and we&apos;ll bring you in as soon as{' '}
          {clinician.name} is free.
        </p>
      ) : (
        <>
          <p className="mt-5 flex justify-between gap-4 text-body-sm">
            <span className="font-semibold text-heading">You&apos;re next</span>
            <span className="text-muted">
              {clinician.inRoom
                ? `${clinician.name} is in the room`
                : `Starts ${formatTime(startsAt)}`}
            </span>
          </p>
          <div aria-hidden="true" className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200">
            <span className="block h-full w-2/5 rounded-full bg-primary motion-safe:mx-auto motion-safe:animate-pulse" />
          </div>
        </>
      )}
    </section>
  );
}

function Tips() {
  const id = useId();
  const [isOpen, setIsOpen] = useState(false);
  return (
    <section className="rounded-lg border border-border bg-background">
      <h2>
        <button
          type="button"
          id={`${id}-button`}
          aria-expanded={isOpen}
          aria-controls={`${id}-panel`}
          onClick={() => setIsOpen(!isOpen)}
          className="flex w-full items-center gap-4 rounded-lg p-5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-success-300 text-heading">
            <ClipboardPulseIcon className="size-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-body-lg font-bold text-heading">While you wait</span>
            <span className="block text-body text-muted">
              4 quick tips to get the most from your call
            </span>
          </span>
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-slate-100">
            <ChevronDownIcon
              className={cn('size-4 motion-safe:transition-transform', isOpen && 'rotate-180')}
            />
          </span>
        </button>
      </h2>
      <AccordionPanel
        id={`${id}-panel`}
        labelledBy={`${id}-button`}
        isOpen={isOpen}
        className="px-5 pb-5"
      >
        <ul className="list-disc space-y-2 border-t border-border pt-4 pl-5 text-body text-foreground">
          {TIPS.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ul>
      </AccordionPanel>
    </section>
  );
}

type WaitingRoomProps = {
  bookingId: string;
  room: VisitRoom;
  fullName: string;
  devices: Devices;
  /** Back to the camera and mic choices. */
  onSettings: () => void;
};

/** P2·24 and P2·25: until Dr. Dieter lets them in. */
export function WaitingRoom({ bookingId, room, fullName, devices, onSettings }: WaitingRoomProps) {
  const questions = useVisitQuestions(bookingId);
  const asked = questions.data?.filter(({ askedBy }) => askedBy === 'patient') ?? [];
  const waited = useElapsed(room.checkedInAt ? Date.parse(room.checkedInAt) : undefined);
  const { name, runningLateMinutes: late } = room.clinician;
  const { isCameraOn, isMicOn, stream } = devices;

  return (
    <VisitFrame
      step={2}
      startsAt={room.startsAt}
      className="max-w-300"
      banner={
        late ? (
          <p className="flex items-center justify-center gap-3 bg-warning-400 px-6 py-4 text-body-lg font-bold text-foreground">
            <ClockIcon className="size-5 shrink-0" />
            {name} is running about {late} minutes late
          </p>
        ) : undefined
      }
    >
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_27rem]">
        <div className="min-w-0">
          <div className="relative">
            <SelfView
              track={isCameraOn ? stream?.getVideoTracks()[0] : undefined}
              isMicOn={isMicOn}
              name={`You · ${fullName}`}
              className="aspect-4/3 w-full rounded-lg lg:aspect-auto lg:h-[min(40rem,calc(100dvh-14rem))]"
            />
            <p
              className={cn(
                'absolute top-3 right-3 flex items-center gap-2 rounded-md px-3 py-1.5 text-body-sm text-heading tabular-nums md:top-5 md:right-5',
                late ? 'bg-warning-400' : 'bg-background',
              )}
            >
              <ClockIcon className="size-4" />
              Waiting · {formatCountdown(waited)}
            </p>
            <div className="absolute inset-x-0 bottom-12 flex justify-center gap-3 md:bottom-6">
              <PreviewControls devices={devices} />
              <button
                type="button"
                aria-label="Camera and mic settings"
                onClick={onSettings}
                className={CONTROL_CLASSES}
              >
                <GearIcon className="size-5" />
              </button>
            </div>
          </div>
          <p className="mt-4 flex items-center gap-3 rounded-md bg-success-subtle px-5 py-4 text-body text-foreground">
            <ShieldIcon className="size-5 shrink-0 text-success-500" />
            {name} can&apos;t see or hear you until you&apos;re let in.
          </p>
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          <DoctorCard room={room} />
          <section aria-labelledby="ask-before" className={CARD_CLASSES}>
            <h2
              id="ask-before"
              className="flex items-center gap-3 text-body-lg font-bold text-heading"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-navy-100">
                <MessageIcon className="size-5" />
              </span>
              Ask a question before the call
            </h2>
            {asked.length > 0 && (
              <div className="mt-4">
                <AskedQuestions questions={asked} />
              </div>
            )}
            <div className="mt-4">
              <AskQuestion
                bookingId={bookingId}
                placeholder="What would you like to ask?"
                note={`${name} sees it before letting you in`}
              />
            </div>
          </section>
          <Tips />
          <ButtonLink
            href={consultationHref(bookingId)}
            variant="tertiary"
            size="md"
            className="self-center"
          >
            <LogOutIcon className="size-5" />
            Leave waiting room
          </ButtonLink>
        </div>
      </div>
    </VisitFrame>
  );
}
