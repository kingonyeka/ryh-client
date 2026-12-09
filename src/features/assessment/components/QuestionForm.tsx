'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useId, useState } from 'react';
import { z } from 'zod';

import { Alert } from '@/components/ui/Alert';
import { BOOK_HREF } from '@/features/checkout';

import { ASSESSMENT_ERROR_MESSAGES, getAssessmentErrorKind } from '../assessment-errors';
import { useAnswerSaver } from '../hooks/useAnswerSaver';
import {
  ASSESSMENT_HREF,
  isSkippable,
  nextHref,
  previousHref,
  RETURN_PARAM,
  RETURN_TO_REVIEW,
  REVIEW_HREF,
  type BuiltQuestionKey,
} from '../questions';
import { multiChoiceSchema, type Assessment, type Question, type QuestionList } from '../schemas';

import { GoalChoice } from './GoalChoice';
import { MultiChoice, SelectedCount } from './MultiChoice';
import { QuestionFrame } from './QuestionFrame';

type Draft = string | string[] | null;

// Cards save on click; ticks wait for a pause, so quick ticking sends one request.
const SAVE_DELAY_MS: Record<BuiltQuestionKey, number> = { main_goal: 0, tried_before: 500 };

const LINK_CLASSES =
  'rounded-sm text-body-compact font-semibold text-heading hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';

function readSaved(key: BuiltQuestionKey, value: unknown): Draft {
  if (key === 'tried_before') {
    const parsed = multiChoiceSchema.safeParse(value);
    return parsed.success ? parsed.data : [];
  }
  const parsed = z.string().safeParse(value);
  return parsed.success ? parsed.data : null;
}

function isAnswered(draft: Draft) {
  return Array.isArray(draft) ? draft.length > 0 : draft !== null;
}

type QuestionFormProps = {
  questionKey: BuiltQuestionKey;
  question: Question;
  questionList: QuestionList;
  assessment: Assessment;
};

/** One question: the answer saves as it changes; Continue waits for it, then moves on. */
export function QuestionForm({
  questionKey,
  question,
  questionList,
  assessment,
}: QuestionFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const titleId = useId();

  const saved = assessment.answers.find((a) => a.questionKey === questionKey && !a.skipped);
  const [draft, setDraft] = useState<Draft>(() => readSaved(questionKey, saved?.value));
  const [isContinuing, setIsContinuing] = useState(false);
  const saver = useAnswerSaver({
    assessmentId: assessment.id,
    questionKey,
    savedValue: saved?.value,
  });

  const isReturningToReview = searchParams.get(RETURN_PARAM) === RETURN_TO_REVIEW;
  const sectionIndex = questionList.sections.findIndex((s) => s.key === question.section);
  const section = questionList.sections[sectionIndex];
  const options = question.options ?? [];

  function handleChange(next: Draft) {
    setDraft(next);
    if (isAnswered(next)) saver.save(next, SAVE_DELAY_MS[questionKey]);
  }

  async function goOn(value: Draft) {
    setIsContinuing(true);
    try {
      await saver.flush(value);
      router.push(isReturningToReview ? REVIEW_HREF : nextHref(questionKey));
    } catch {
      // The save error shows above the buttons.
      setIsContinuing(false);
    }
  }

  const errorKind = saver.status === 'error' ? getAssessmentErrorKind(saver.error) : null;
  const errorMessage = errorKind ? ASSESSMENT_ERROR_MESSAGES[errorKind] : null;

  return (
    <QuestionFrame
      titleId={titleId}
      position={question.position}
      total={questionList.total}
      estimatedSeconds={questionList.estimatedSeconds}
      sectionNumber={section ? sectionIndex + 1 : undefined}
      sectionTitle={section?.title}
      prompt={question.prompt}
      help={question.help}
      saveStatus={saver.status}
      backHref={previousHref(questionKey)}
      canContinue={isAnswered(draft)}
      isContinuing={isContinuing}
      onContinue={() => void goOn(draft)}
      footerStart={
        isSkippable(questionKey) ? (
          <button
            type="button"
            className={LINK_CLASSES}
            disabled={isContinuing}
            onClick={() => void goOn(null)}
          >
            Skip
          </button>
        ) : (
          <Link href={BOOK_HREF} className={LINK_CLASSES}>
            Skip to booking
          </Link>
        )
      }
      actionsCentre={Array.isArray(draft) ? <SelectedCount count={draft.length} /> : undefined}
      alert={
        errorKind &&
        errorMessage && (
          <Alert tone="error" title={errorMessage.title}>
            {errorMessage.body}{' '}
            {errorKind === 'expired' ? (
              <Link href={ASSESSMENT_HREF} className="font-bold text-heading underline">
                Start again
              </Link>
            ) : errorKind !== 'locked' ? (
              <button
                type="button"
                className="font-bold text-heading underline"
                onClick={() => saver.save(draft)}
              >
                Try again
              </button>
            ) : null}
          </Alert>
        )
      }
    >
      {questionKey === 'tried_before' ? (
        <MultiChoice
          labelledBy={titleId}
          options={options}
          value={Array.isArray(draft) ? draft : []}
          onChange={handleChange}
        />
      ) : (
        <GoalChoice
          name={questionKey}
          labelledBy={titleId}
          options={options}
          value={typeof draft === 'string' ? draft : null}
          onChange={handleChange}
        />
      )}
    </QuestionFrame>
  );
}
