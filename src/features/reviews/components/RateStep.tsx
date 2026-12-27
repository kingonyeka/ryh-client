'use client';

import { useState, type FormEvent, type RefObject } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { Checkbox } from '@/components/ui/Checkbox';
import { ArrowRightIcon, HeartPulseIcon, ShieldIcon } from '@/components/ui/icons';
import { TextareaField } from '@/components/ui/TextareaField';
import { consultationHref, type MemberBooking } from '@/features/consultations';

import { isPoor, MAX_STARS, RATING_WORDS, tagsFor, type ReviewDraft } from '../draft';
import type { ReviewOptions } from '../schemas';
import { tagLabel } from '../tags';
import { CareNote, StepHeader, VisitChip } from './ReviewParts';
import { StarPicker } from '@/components/ui/StarPicker';

const QUESTION_ID = 'rate-question';
const RATING_ERROR_ID = 'rate-error';
const TAGS_ID = 'rate-tags';

type RateStepProps = {
  booking: MemberBooking;
  options: ReviewOptions;
  draft: ReviewDraft;
  onChange: (draft: ReviewDraft) => void;
  onContinue: () => void;
  isSaving: boolean;
  hasSaveError: boolean;
  /** Editing a saved review: offer to remove it. */
  onRemove?: () => void;
  isRemoving: boolean;
  commentRef: RefObject<HTMLTextAreaElement | null>;
};

/** RV·01: the stars, what went well (or could be better), and a comment. */
export function RateStep({
  booking,
  options,
  draft,
  onChange,
  onContinue,
  isSaving,
  hasSaveError,
  onRemove,
  isRemoving,
  commentRef,
}: RateStepProps) {
  const [isMissingRating, setIsMissingRating] = useState(false);
  const poor = isPoor(draft.rating, options);
  const offered = tagsFor(draft.rating, options);
  const picked = draft.tags.filter((tag) => offered.includes(tag));
  const word = RATING_WORDS[draft.rating];

  function toggleTag(tag: string) {
    const tags = draft.tags.includes(tag)
      ? draft.tags.filter((t) => t !== tag)
      : [...draft.tags, tag];
    onChange({ ...draft, tags });
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (draft.rating === 0) {
      setIsMissingRating(true);
      return;
    }
    onContinue();
  }

  return (
    <div className="mx-auto w-full max-w-200">
      <StepHeader step={1} note="About 1 min" privacy="Private unless you share it" />
      <form
        noValidate
        onSubmit={handleSubmit}
        className="mt-4 rounded-lg border border-border bg-background p-6 md:p-12"
      >
        <VisitChip booking={booking} />
        <h1 id={QUESTION_ID} className="mt-5 text-h2 text-heading">
          How was your consultation with {booking.clinician.name}?
        </h1>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <StarPicker
            rating={draft.rating}
            labelledBy={QUESTION_ID}
            describedBy={isMissingRating ? RATING_ERROR_ID : undefined}
            onChange={(rating) => {
              setIsMissingRating(false);
              onChange({ ...draft, rating });
            }}
          />
          {word && (
            <div className="flex flex-col items-end gap-2" aria-live="polite">
              <p className="flex items-center gap-2 rounded-md bg-orange-50 px-4 py-2 text-body-lg font-semibold text-orange-700">
                <HeartPulseIcon className="size-5" />
                {word}
              </p>
              <p className="text-caption text-muted">
                {draft.rating} out of {MAX_STARS} stars
              </p>
            </div>
          )}
        </div>
        {isMissingRating && (
          <p id={RATING_ERROR_ID} role="alert" className="mt-3 text-body-sm text-error-700">
            Pick a star rating to carry on.
          </p>
        )}

        <div role="group" aria-labelledby={TAGS_ID} className="mt-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p id={TAGS_ID} className="text-body-lg font-bold text-heading">
              {poor ? 'What could be better?' : 'What went well?'}
            </p>
            <p className="text-caption text-muted">Pick any · {picked.length} selected</p>
          </div>
          <div className="mt-4 flex flex-wrap gap-x-8 gap-y-5">
            {offered.map((tag) => (
              <Checkbox
                key={tag}
                label={tagLabel(tag)}
                checked={picked.includes(tag)}
                onChange={() => toggleTag(tag)}
              />
            ))}
          </div>
        </div>

        {poor && (
          <Checkbox
            className="mt-8 rounded-md bg-surface p-4"
            label="Ask the care team to contact me"
            hint="Someone gets in touch within 1 business day to put things right."
            checked={draft.contactMe}
            onChange={(event) => onChange({ ...draft, contactMe: event.target.checked })}
          />
        )}

        <TextareaField
          ref={commentRef}
          className="mt-8"
          label="Anything you’d like to add? (optional)"
          maxLength={options.commentMaxLength}
          value={draft.comment}
          onChange={(event) => onChange({ ...draft, comment: event.target.value })}
          hint={`${draft.comment.length} / ${options.commentMaxLength}`}
        />

        {hasSaveError && (
          <Alert tone="error" title="Your rating didn’t save" className="mt-6">
            Please check your connection and try again.
          </Alert>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
          <div className="flex flex-wrap items-center gap-4">
            <ButtonLink href={consultationHref(booking.id)} variant="secondary" size="lg">
              Skip
            </ButtonLink>
            {onRemove && (
              <Button
                variant="tertiary"
                size="md"
                className="text-error-700"
                isLoading={isRemoving}
                loadingLabel="Removing…"
                onClick={onRemove}
              >
                Remove my review
              </Button>
            )}
          </div>
          <Button type="submit" size="lg" isLoading={isSaving} loadingLabel="Saving…">
            {poor ? 'Send feedback' : 'Continue'}
            <ArrowRightIcon className="size-5" />
          </Button>
        </div>
      </form>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <CareNote className="flex items-center gap-2">
          <ShieldIcon className="size-4 shrink-0 text-success-500" />
          Your rating goes to the care team and {booking.clinician.name}. It never affects your
          care.
        </CareNote>
        {!poor && <CareNote>Next: share (optional)</CareNote>}
      </div>
    </div>
  );
}
