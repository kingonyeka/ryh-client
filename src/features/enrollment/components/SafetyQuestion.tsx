'use client';

import Link from 'next/link';
import { useId } from 'react';

import { Alert } from '@/components/ui/Alert';
import { InfoIcon } from '@/components/ui/icons';
import { QuestionFrame } from '@/components/ui/QuestionFrame';
import { Radio } from '@/components/ui/Radio';

import { CONSULTATION_FIRST_HREF, SAFETY_CHECK } from '../content';
import { SEX_STEP, type SafetyStep } from '../safety-steps';

const SEX_OPTIONS = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
];
const YES_NO = [
  { value: 'yes', label: 'Yes' },
  { value: 'no', label: 'No' },
];

type SafetyQuestionProps = {
  step: SafetyStep;
  position: number;
  total: number;
  /** "male" / "female", or "yes" / "no" */
  value: string | undefined;
  onChange: (value: string) => void;
  backHref: string;
  isSending: boolean;
  hasFailed: boolean;
  onContinue: () => void;
};

/** SC2·02–06: one question; a "yes" says what it means straight away. */
export function SafetyQuestion({
  step,
  position,
  total,
  value,
  onChange,
  backHref,
  isSending,
  hasFailed,
  onContinue,
}: SafetyQuestionProps) {
  const titleId = useId();
  const isSex = step.id === SEX_STEP;
  // Until they've said their sex, it could be four questions or five.
  const progressText = isSex ? `Question ${position}` : `Question ${position} of ${total}`;

  return (
    <QuestionFrame
      titleId={titleId}
      position={position}
      total={total}
      progressLabel="Safety check progress"
      progressText={progressText}
      timeLeft={step.timeLeft}
      sectionNumber={position}
      sectionTitle={step.section}
      prompt={step.title}
      help={step.help}
      backHref={backHref}
      canContinue={value !== undefined}
      isContinuing={isSending}
      continuingLabel={SAFETY_CHECK.submitting}
      onContinue={onContinue}
      footerStart={
        <Link
          href={CONSULTATION_FIRST_HREF}
          className="rounded-sm text-body-compact font-semibold text-heading hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          {SAFETY_CHECK.talkFirst}
        </Link>
      }
      alert={
        hasFailed && (
          <Alert tone="error" title={SAFETY_CHECK.submitError}>
            {SAFETY_CHECK.tryAgainHint}
          </Alert>
        )
      }
    >
      <div
        role="radiogroup"
        aria-labelledby={titleId}
        className="grid gap-5 pt-2 @lg:grid-cols-2 @lg:gap-4"
      >
        {(isSex ? SEX_OPTIONS : YES_NO).map((option) => (
          <Radio
            key={option.value}
            name={`safety-${step.id}`}
            value={option.value}
            label={option.label}
            checked={value === option.value}
            onChange={() => onChange(option.value)}
            className="justify-self-start"
          />
        ))}
      </div>
      <div role="status">
        {value === 'yes' && (
          <div className="mt-6 rounded-lg border border-l-4 border-border border-l-primary px-4 py-5 @lg:px-6">
            <p className="text-body-md font-bold text-heading">{SAFETY_CHECK.yesTitle}</p>
            <p className="mt-2 text-body-compact text-muted">
              {position === total ? SAFETY_CHECK.yesLast : SAFETY_CHECK.yesMore}
            </p>
          </div>
        )}
      </div>
      <p className="mt-6 flex items-start gap-2 text-body-sm text-muted">
        <InfoIcon className="mt-0.5 size-4 shrink-0" />
        {isSex ? SAFETY_CHECK.sexHint : SAFETY_CHECK.unsureHint}
      </p>
    </QuestionFrame>
  );
}
