'use client';

import { useId, useState } from 'react';

import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { AlertTriangleIcon, ShieldIcon, SpinnerIcon } from '@/components/ui/icons';

import { STOP_RECORDING_MESSAGE } from '../consent';
import { useAskQuestion } from '../hooks/useVisitRoom';

const CARD_CLASSES =
  'w-full max-w-110 rounded-lg bg-background p-6 text-center text-foreground shadow-overlay md:p-8';

type RecordingHoldProps = { bookingId: string; doctorName: string; onAgree: () => void };

/**
 * Not designed: a recording is on and they didn't agree to it, so their camera and mic are off
 * (user, 2026-12-15). They can agree after all, or ask Dr. Dieter to stop it.
 */
export function RecordingHold({ bookingId, doctorName, onAgree }: RecordingHoldProps) {
  const [clientId] = useState(() => crypto.randomUUID());
  const ask = useAskQuestion(bookingId);

  return (
    <section aria-labelledby="recording-hold" className={CARD_CLASSES}>
      <ShieldIcon className="mx-auto size-10 text-success-500" />
      <h2 id="recording-hold" className="mt-3 text-h3 text-heading">
        Your camera and mic are off
      </h2>
      <p className="mt-2 text-body text-muted">
        This call is set to be recorded, and you didn&apos;t agree to that. You can see and hear{' '}
        {doctorName}, but you won&apos;t be recorded. Your camera and mic can go on once recording
        is off.
      </p>
      <div className="mt-5 flex flex-col gap-3">
        {ask.isSuccess ? (
          <p
            role="status"
            className="rounded-md bg-success-subtle px-4 py-3 text-body-sm font-semibold text-success-strong"
          >
            We&apos;ve asked {doctorName} to turn it off.
          </p>
        ) : (
          <Button
            size="md"
            isFullWidth
            isLoading={ask.isPending}
            loadingLabel="Asking…"
            onClick={() => ask.mutate({ clientId, prompt: STOP_RECORDING_MESSAGE })}
          >
            Ask {doctorName} to turn it off
          </Button>
        )}
        {ask.isError && (
          <p role="alert" className="text-caption text-error-field">
            We couldn&apos;t send it. Please try again.
          </p>
        )}
        <Button variant="secondary" size="md" isFullWidth onClick={onAgree}>
          I agree to be recorded
        </Button>
      </div>
    </section>
  );
}

type ReconnectingProps = { doctorName: string; isAudioOnly: boolean; onAudioOnly: () => void };

/** P2·30: the connection dropped; Daily keeps trying by itself. */
export function Reconnecting({ doctorName, isAudioOnly, onAudioOnly }: ReconnectingProps) {
  return (
    <section role="status" aria-label="Reconnecting" className={CARD_CLASSES}>
      <SpinnerIcon className="mx-auto size-12 text-primary" />
      <h2 className="mt-4 text-h2 text-heading">Reconnecting…</h2>
      <p className="mt-2 text-body text-muted">
        We&apos;re trying to bring you back to {doctorName}. Your visit is still open.
      </p>
      {!isAudioOnly && (
        <>
          <Button size="md" isFullWidth className="mt-5" onClick={onAudioOnly}>
            Switch to audio only
          </Button>
          <p className="mt-3 text-caption text-muted">
            Uses less data. You can turn your camera back on any time.
          </p>
        </>
      )}
    </section>
  );
}

export function WeakConnectionBanner() {
  return (
    <p
      role="status"
      className="flex items-center justify-center gap-2 rounded-md bg-warning-400 px-4 py-2 text-body-sm font-semibold text-foreground"
    >
      <AlertTriangleIcon className="size-4 shrink-0" />
      Your connection is weak, so the video may freeze.
    </p>
  );
}

type LeaveDialogProps = {
  isOpen: boolean;
  doctorName: string;
  onStay: () => void;
  onLeave: () => void;
};

/** Not designed: one tap on Leave shouldn't end a call by accident. */
export function LeaveDialog({ isOpen, doctorName, onStay, onLeave }: LeaveDialogProps) {
  const titleId = useId();
  return (
    <Dialog isOpen={isOpen} onClose={onStay} labelledBy={titleId} className="md:max-w-110">
      <div className="p-6 text-center md:p-8">
        <h2 id={titleId} className="text-h3 text-heading">
          Leave the call?
        </h2>
        <p className="mt-2 text-body text-muted">
          You can come back until {doctorName} ends the visit.
        </p>
        <div className="mt-6 grid gap-3 md:grid-cols-2">
          <Button variant="secondary" size="md" onClick={onStay}>
            Stay
          </Button>
          <Button
            size="md"
            className="bg-error-600 enabled:hover:bg-error-700 enabled:active:bg-error-800"
            onClick={onLeave}
          >
            Leave call
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
