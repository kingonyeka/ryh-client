'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useId, useState } from 'react';

import { Alert } from '@/components/ui/Alert';
import { BOOK_HREF } from '@/features/checkout';

import { SavedChip } from '../components/SavedChip';
import { ASSESSMENT_ERROR_MESSAGES, getAssessmentErrorKind } from '../assessment-errors';
import type { QuestionFrameProps } from '@/components/ui/QuestionFrame';
import {
  ASSESSMENT_HREF,
  isSkippable,
  nextHref,
  previousHref,
  RETURN_PARAM,
  RETURN_TO_REVIEW,
  REVIEW_HREF,
  timeLeftLabel,
  type BuiltQuestionKey,
} from '../questions';
import type { Assessment, Question, QuestionList } from '../schemas';

import { useAnswerSaver } from './useAnswerSaver';

const LINK_CLASSES =
  'rounded-sm text-body-compact font-semibold text-heading hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';

export type QuestionProps = {
  questionKey: BuiltQuestionKey;
  question: Question;
  questionList: QuestionList;
  assessment: Assessment;
};

type FrameProps = Omit<
  QuestionFrameProps,
  'canContinue' | 'onContinue' | 'children' | 'actionsCentre'
>;

/**
 * What every question shares: its saved answer, saving as it changes, Continue and Skip, and
 * the frame around it. Each question keeps its own draft and passes its answer in.
 */
export function useQuestionFlow({
  questionKey,
  question,
  questionList,
  assessment,
}: QuestionProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const titleId = useId();
  const [isContinuing, setIsContinuing] = useState(false);

  const saved = assessment.answers.find((a) => a.questionKey === questionKey && !a.skipped);
  const saver = useAnswerSaver({
    assessmentId: assessment.id,
    questionKey,
    savedValue: saved?.value,
  });

  const isReturningToReview = searchParams.get(RETURN_PARAM) === RETURN_TO_REVIEW;
  const sectionIndex = questionList.sections.findIndex((s) => s.key === question.section);
  const section = questionList.sections[sectionIndex];

  /** Saves the answer and moves on; `null` skips. Stays put if the save fails. */
  async function goOn(answer: unknown) {
    setIsContinuing(true);
    try {
      await saver.flush(answer);
      router.push(isReturningToReview ? REVIEW_HREF : nextHref(questionKey));
    } catch {
      // The save error shows above the buttons.
      setIsContinuing(false);
    }
  }

  const errorKind = saver.status === 'error' ? getAssessmentErrorKind(saver.error) : null;
  const errorMessage = errorKind ? ASSESSMENT_ERROR_MESSAGES[errorKind] : null;

  /** The frame's props for the current answer (undefined while it isn't complete). */
  function frame(answer: unknown): FrameProps {
    return {
      titleId,
      position: question.position,
      total: questionList.total,
      sectionNumber: section ? sectionIndex + 1 : undefined,
      sectionTitle: section?.title,
      prompt: question.prompt,
      help: question.help,
      progressLabel: 'Assessment progress',
      timeLeft: timeLeftLabel(question.position, questionList.total),
      status: <SavedChip status={saver.status} />,
      backHref: previousHref(questionKey),
      isContinuing,
      footerStart: isSkippable(questionKey) ? (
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
      ),
      alert: errorKind && errorMessage && (
        <Alert tone="error" title={errorMessage.title}>
          {errorMessage.body}{' '}
          {errorKind === 'expired' ? (
            <Link href={ASSESSMENT_HREF} className="font-bold text-heading underline">
              Start again
            </Link>
          ) : errorKind !== 'locked' && answer !== undefined ? (
            <button
              type="button"
              className="font-bold text-heading underline"
              onClick={() => saver.save(answer)}
            >
              Try again
            </button>
          ) : null}
        </Alert>
      ),
    };
  }

  return {
    titleId,
    savedValue: saved?.value,
    save: saver.save,
    saveError: saver.status === 'error' ? saver.error : null,
    goOn,
    frame,
  };
}
