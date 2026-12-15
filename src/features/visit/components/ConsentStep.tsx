import type { ComponentType } from 'react';

import { Button } from '@/components/ui/Button';
import {
  ArrowRightIcon,
  DocumentIcon,
  ShieldIcon,
  VideoIcon,
  type IconProps,
} from '@/components/ui/icons';

import type { Consent } from '../consent';
import type { VisitRoom } from '../schemas';
import { StepChip, VisitFrame } from './VisitFrame';

type PointProps = { icon: ComponentType<IconProps>; title: string; detail: string };

function Point({ icon: Icon, title, detail }: PointProps) {
  return (
    <li className="flex gap-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-background text-heading">
        <Icon className="size-5" />
      </span>
      <div>
        <h3 className="text-body font-bold text-heading">{title}</h3>
        <p className="text-caption text-muted">{detail}</p>
      </div>
    </li>
  );
}

type ConsentStepProps = {
  room: VisitRoom;
  onAnswer: (consent: Consent) => void;
};

/**
 * Step 1 (the frame's P2·27 pop-up, asked before the call instead, as that's when the API takes
 * the answer): what's recorded and transcribed, and Dr. Dieter's notes when he shared them.
 */
export function ConsentStep({ room, onAnswer }: ConsentStepProps) {
  const { recording, sharedNotes, clinician, startsAt } = room;
  // Once they're checked in, the API keeps the answer it got about the transcript.
  const isBack = room.state !== 'scheduled';

  return (
    <VisitFrame step={0} startsAt={startsAt} className="max-w-160">
      <StepChip step={0} note="about 30 seconds" />
      <h1 className="mt-4 text-h2 text-heading md:text-h1">
        {recording ? 'This call will be recorded' : 'An AI notetaker can join the call'}
      </h1>
      <p className="mt-2 text-body-lg text-muted">
        {recording
          ? `${clinician.name} records consultations so nothing you discuss gets lost. An AI notetaker also writes a transcript and draft notes.`
          : `It writes a transcript and draft notes, so ${clinician.name} can listen to you instead of typing.`}
      </p>

      {sharedNotes && sharedNotes.length > 0 && (
        <section
          aria-labelledby="shared-notes"
          className="mt-6 rounded-lg border border-border bg-background p-5 md:p-6"
        >
          <h2 id="shared-notes" className="text-body-lg font-bold text-heading">
            {clinician.name}&apos;s notes for your call
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-body text-foreground">
            {sharedNotes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </section>
      )}

      <section
        aria-label="What you agree to"
        className="mt-6 rounded-lg border border-border bg-background p-5 md:p-8"
      >
        <ul className="flex flex-col gap-5 rounded-md bg-surface p-5">
          {recording && (
            <Point
              icon={VideoIcon}
              title="Video and audio recording"
              detail="Saved privately to your record. Only your care team can watch it."
            />
          )}
          <Point
            icon={DocumentIcon}
            title="AI notetaker"
            detail={`Writes a transcript and draft notes. ${clinician.name} reviews every note before it reaches you.`}
          />
          <Point
            icon={ShieldIcon}
            title="It's your choice"
            detail={
              recording
                ? `If you don't agree, you can still have your call. Your camera and mic stay off while recording is on, until ${clinician.name} turns it off.`
                : `If you don't agree, the call goes ahead and ${clinician.name} takes notes by hand.`
            }
          />
        </ul>
        <div className="mt-6 flex flex-col gap-3">
          <Button size="md" isFullWidth onClick={() => onAnswer({ transcript: true, recording })}>
            {isBack ? 'Agree and go back in' : 'Agree and continue'}
            <ArrowRightIcon className="size-5" />
          </Button>
          <Button
            variant="secondary"
            size="md"
            isFullWidth
            onClick={() => onAnswer({ transcript: false, recording: false })}
          >
            Continue without agreeing
          </Button>
        </div>
      </section>
    </VisitFrame>
  );
}
