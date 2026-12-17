'use client';

import { useEffect, type ReactNode } from 'react';

import { Button } from './Button';
import { ButtonLink } from './ButtonLink';
import { ArrowLeftIcon, ArrowRightIcon } from './icons';
import { Keycap } from './Keycap';
import { ProgressBar } from './ProgressBar';

// Enter continues unless it already does something where it was pressed.
const ENTER_HANDLED_BY = 'a, button, textarea, select, [contenteditable="true"]';

export type QuestionFrameProps = {
  titleId: string;
  position: number;
  total: number;
  /** Names the progress bar, e.g. "Assessment progress". */
  progressLabel: string;
  /** Instead of "Question 2 of 5". */
  progressText?: string;
  /** "About 45 sec left" */
  timeLeft: string;
  /** Top right, e.g. "Saved". */
  status?: ReactNode;
  sectionNumber?: number;
  sectionTitle?: string;
  prompt: string;
  help?: string | null;
  backHref: string;
  canContinue: boolean;
  isContinuing: boolean;
  /** Announced while it does. */
  continuingLabel?: string;
  onContinue: () => void;
  /** Under the card on the left: "Skip" or "Skip to booking". */
  footerStart: ReactNode;
  /** Between Back and Continue, e.g. "3 selected". */
  actionsCentre?: ReactNode;
  /** A save error, above Back and Continue. */
  alert?: ReactNode;
  children: ReactNode;
};

/** P2·02–07, SC2·02–06: progress, the question card with Back / Continue, and the line under it. */
export function QuestionFrame({
  titleId,
  position,
  total,
  progressLabel,
  progressText = `Question ${position} of ${total}`,
  timeLeft,
  status,
  sectionNumber,
  sectionTitle,
  prompt,
  help,
  backHref,
  canContinue,
  isContinuing,
  continuingLabel = 'Saving your answer…',
  onContinue,
  footerStart,
  actionsCentre,
  alert,
  children,
}: QuestionFrameProps) {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const hasModifier = event.altKey || event.ctrlKey || event.metaKey || event.shiftKey;
      if (event.key !== 'Enter' || hasModifier || event.isComposing || event.defaultPrevented) {
        return;
      }
      if (event.target instanceof Element && event.target.closest(ENTER_HANDLED_BY)) return;
      if (!canContinue || isContinuing) return;
      event.preventDefault();
      onContinue();
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [canContinue, isContinuing, onContinue]);

  return (
    <div className="px-6 pt-7 pb-8 md:px-8 md:pt-10">
      <div className="mx-auto max-w-180">
        <div className="flex items-center justify-between gap-4">
          <p className="text-body-compact font-bold text-heading">
            {progressText} · {timeLeft}
          </p>
          {status}
        </div>
        <ProgressBar
          value={position}
          max={total}
          label={progressLabel}
          valueText={progressText}
          className="mt-3"
        />

        <section
          aria-labelledby={titleId}
          className="@container mt-5 rounded-lg border border-border bg-background px-4 py-6 md:px-12 md:py-10"
        >
          {sectionTitle && (
            <p className="inline-flex h-8 items-center gap-2 rounded-md bg-navy-200 px-2 text-body-compact font-bold text-heading">
              {sectionNumber !== undefined && (
                <span className="flex size-5 items-center justify-center rounded-full bg-navy-900 text-caption text-on-brand">
                  {sectionNumber}
                </span>
              )}
              {sectionTitle}
            </p>
          )}
          <h1 id={titleId} className="mt-4 text-h1-mobile text-heading md:text-h1">
            {prompt}
          </h1>
          {help && <p className="mt-2 text-body-md text-muted">{help}</p>}

          <div className="mt-8">{children}</div>

          {alert && <div className="mt-6">{alert}</div>}

          <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-border pt-6 md:justify-between">
            <ButtonLink href={backHref} variant="secondary" size="md" className="px-8">
              <ArrowLeftIcon className="size-5" />
              Back
            </ButtonLink>
            {actionsCentre && (
              <div className="order-first flex w-full justify-center md:order-none md:w-auto">
                {actionsCentre}
              </div>
            )}
            <Button
              size="md"
              // Fills the row on phones; drops under Back when both don't fit (320px).
              className="min-w-fit flex-1 px-8 md:flex-none"
              disabled={!canContinue}
              isLoading={isContinuing}
              loadingLabel={continuingLabel}
              onClick={onContinue}
            >
              Continue
              <ArrowRightIcon className="size-5" />
            </Button>
          </div>
        </section>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-2">
          {footerStart}
          <p className="flex items-center gap-2 text-caption text-muted">
            Press <Keycap>Enter</Keycap> to continue
          </p>
        </div>
      </div>
    </div>
  );
}
