'use client';

import type { FormEvent } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { ArrowLeftIcon, LockIcon, MessageIcon, SendIcon } from '@/components/ui/icons';
import { Switch } from '@/components/ui/Switch';
import type { MemberBooking } from '@/features/consultations';

import type { ReviewDraft } from '../draft';
import { NpsScale } from './NpsScale';
import { ReviewPreview } from './ReviewPreview';
import { StepHeader } from './ReviewParts';

const QUESTION_ID = 'recommend-question';
const SHARE_ID = 'share-title';

type ShareStepProps = {
  booking: MemberBooking;
  draft: ReviewDraft;
  /** "Jane T." */
  name: string;
  onChange: (draft: ReviewDraft) => void;
  onBack: () => void;
  /** Back to RV·01 with the comment focused. */
  onEditWords: () => void;
  onSubmit: () => void;
  isSaving: boolean;
  hasSaveError: boolean;
};

/** RV·02 (optional): would they recommend us, and may we show their words. */
export function ShareStep({ booking, draft, name, onChange, ...props }: ShareStepProps) {
  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    props.onSubmit();
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_25rem] lg:gap-10">
      <div>
        <StepHeader step={2} note="Optional" privacy="You decide what’s shared" />
        <form
          noValidate
          onSubmit={handleSubmit}
          className="mt-4 rounded-lg border border-border bg-background p-6 md:p-12"
        >
          <h1 id={QUESTION_ID} className="text-h2 text-heading">
            Would you recommend Reclaim to a friend?
          </h1>
          <p className="mt-2 text-body-lg text-muted">
            0 is not at all likely, 10 is extremely likely.
          </p>
          <div className="mt-6">
            <NpsScale
              score={draft.recommendScore}
              labelledBy={QUESTION_ID}
              onChange={(recommendScore) => onChange({ ...draft, recommendScore })}
            />
          </div>

          <div className="mt-8 flex items-start gap-4 rounded-lg border border-orange-100 bg-accent-subtle p-5">
            <span
              aria-hidden="true"
              className="flex size-10 shrink-0 items-center justify-center rounded-md bg-background text-primary"
            >
              <MessageIcon className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-3">
                <h2 id={SHARE_ID} className="text-body-lg font-semibold text-heading">
                  Share your words?
                </h2>
                <Switch
                  isChecked={draft.share}
                  aria-labelledby={SHARE_ID}
                  onChange={(share) => onChange({ ...draft, share })}
                  className="mt-0.5"
                />
              </div>
              <p className="mt-1 text-body-sm text-foreground">
                Once our team checks it, we may show your review with your first name and initial.
                You can change this anytime.
              </p>
            </div>
          </div>
          <p className="mt-4 flex items-center gap-2 text-caption text-muted">
            <LockIcon className="size-4 shrink-0" />
            Never your full name, photo, health details or weight numbers.
          </p>

          {props.hasSaveError && (
            <Alert tone="error" title="Your review didn’t send" className="mt-6">
              Please check your connection and try again.
            </Alert>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
            <Button variant="secondary" size="lg" onClick={props.onBack}>
              <ArrowLeftIcon className="size-5" />
              Back
            </Button>
            <Button type="submit" size="lg" isLoading={props.isSaving} loadingLabel="Sending…">
              Submit review
              <SendIcon className="size-5" />
            </Button>
          </div>
        </form>
      </div>
      <div className="lg:pt-0.5">
        <ReviewPreview
          draft={draft}
          name={name}
          visitName={booking.visitType.shortName}
          visitDate={booking.startsAt}
          onEditWords={props.onEditWords}
        />
      </div>
    </div>
  );
}
