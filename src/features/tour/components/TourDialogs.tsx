'use client';

import { useEffect, useId, type ReactNode } from 'react';

import partyImage from '@/assets/marketing/party-cone.png';
import brandMark from '@/assets/portal/brand-mark.png';
import { Button } from '@/components/ui/Button';
import { ContentImage } from '@/components/ui/ContentImage';
import { Dialog } from '@/components/ui/Dialog';
import { CompassIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

import { WELCOME, type tourSteps } from '../content';

type TourDialogProps = {
  titleId: string;
  /** Esc or a click outside. */
  onClose: () => void;
  className?: string;
  children: ReactNode;
};

/** The app's dialog over the tour's darker page. */
function TourDialog({ titleId, onClose, className, children }: TourDialogProps) {
  // Opened at its title: focusing the first button would scroll past it on small screens.
  useEffect(() => {
    const title = document.getElementById(titleId);
    title?.focus();
    title?.closest('dialog')?.scrollTo?.({ top: 0 });
  }, [titleId]);

  return (
    <Dialog
      isOpen
      onClose={onClose}
      labelledBy={titleId}
      className={cn('backdrop:bg-brand-deep/80', className)}
    >
      <div className="flex flex-col items-center p-6 text-center md:p-8 short:p-6">{children}</div>
    </Dialog>
  );
}

type WelcomeDialogProps = {
  firstName: string;
  steps: ReturnType<typeof tourSteps>;
  onStart: () => void;
  onSkip: () => void;
};

/** TR·00: what the tour covers, and starting or skipping it. */
export function WelcomeDialog({ firstName, steps, onStart, onSkip }: WelcomeDialogProps) {
  const titleId = useId();

  return (
    <TourDialog titleId={titleId} onClose={onSkip} className="md:max-w-140">
      <span className="flex size-18 items-center justify-center rounded-full bg-accent-subtle short:size-14">
        <span className="relative size-10 short:size-8">
          <ContentImage src={brandMark} alt="" fill sizes="40px" className="object-contain" />
        </span>
      </span>
      <p className="mt-5 rounded-md bg-accent-subtle px-2.5 py-1 text-eyebrow text-accent short:mt-3">
        {WELCOME.chip}
      </p>
      <h2 id={titleId} tabIndex={-1} className="mt-5 text-h2 text-heading outline-none short:mt-3">
        Welcome to Reclaim, {firstName}
      </h2>
      <p className="mt-3 text-body-compact text-muted">{WELCOME.body}</p>
      <ul className="mt-5 flex w-full flex-col gap-2 text-left short:mt-4">
        {steps.map(({ id, area, areaDetail, icon: Icon }) => (
          <li
            key={id}
            className="flex items-center gap-3 rounded-md bg-surface px-3.5 py-3 short:py-2"
          >
            <Icon className="text-accent" />
            <div className="min-w-0">
              <p className="text-label font-semibold text-heading">{area}</p>
              <p className="text-caption text-muted">{areaDetail}</p>
            </div>
          </li>
        ))}
      </ul>
      <Button isFullWidth className="mt-5 short:mt-4 short:h-12" onClick={onStart}>
        {WELCOME.start}
      </Button>
      <Button variant="tertiary" size="md" isFullWidth className="mt-3 short:mt-1" onClick={onSkip}>
        {WELCOME.skip}
      </Button>
    </TourDialog>
  );
}

type SkipTourDialogProps = { hint: string; onContinue: () => void; onSkip: () => void };

/** TR·07: leaving part-way. Esc goes back to the tour. */
export function SkipTourDialog({ hint, onContinue, onSkip }: SkipTourDialogProps) {
  const titleId = useId();

  return (
    <TourDialog titleId={titleId} onClose={onContinue} className="md:max-w-105">
      <span
        aria-hidden="true"
        className="flex size-18 items-center justify-center rounded-2xl bg-accent-subtle text-accent"
      >
        <CompassIcon className="size-8" />
      </span>
      <h2
        id={titleId}
        tabIndex={-1}
        className="mt-5 text-h2 text-heading outline-none md:text-tagline"
      >
        Skip the tour?
      </h2>
      <p className="mt-4 text-body-sm text-muted">No problem. {hint}</p>
      <Button size="md" isFullWidth className="mt-4" onClick={onContinue}>
        Continue tour
      </Button>
      <Button variant="tertiary" size="md" isFullWidth className="mt-2" onClick={onSkip}>
        Skip tour
      </Button>
    </TourDialog>
  );
}

type AllSetDialogProps = { hint: string; areas: readonly string[]; onClose: () => void };

/** TR·06: the end, with what was covered. */
export function AllSetDialog({ hint, areas, onClose }: AllSetDialogProps) {
  const titleId = useId();

  return (
    <TourDialog titleId={titleId} onClose={onClose} className="md:max-w-120">
      <span className="relative size-30">
        <ContentImage src={partyImage} alt="" fill sizes="120px" className="object-contain" />
      </span>
      <h2 id={titleId} tabIndex={-1} className="mt-4 text-h2 text-heading outline-none">
        You&apos;re all set!
      </h2>
      <p className="mt-2 text-body-compact text-muted">{hint}</p>
      <ul className="mt-5 flex flex-wrap justify-center gap-2">
        {areas.map((area) => (
          <li
            key={area}
            className="flex items-center gap-2 rounded-md bg-success-subtle px-2.5 py-1.5 text-caption font-medium text-success-strong"
          >
            <span aria-hidden="true" className="size-1.5 rounded-full bg-success-strong" />
            {area}
          </li>
        ))}
      </ul>
      <Button size="md" isFullWidth className="mt-5" onClick={onClose}>
        Start exploring
      </Button>
    </TourDialog>
  );
}
