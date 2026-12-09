import { getErrorCode } from '@/lib/api-client';

// Assessment error codes the question screens react to (references/api-reference.md).
export const ASSESSMENT_ERROR = {
  notFound: 'assessment_not_found',
  completed: 'assessment_completed',
  validationFailed: 'validation_failed',
  notSubmitted: 'assessment_not_submitted',
  nothingAnswered: 'nothing_answered',
} as const;

export type AssessmentErrorKind = 'expired' | 'locked' | 'invalid' | 'other';

export function getAssessmentErrorKind(error: unknown): AssessmentErrorKind {
  switch (getErrorCode(error)) {
    case ASSESSMENT_ERROR.notFound:
      return 'expired';
    case ASSESSMENT_ERROR.completed:
      return 'locked';
    case ASSESSMENT_ERROR.validationFailed:
      return 'invalid';
    default:
      return 'other';
  }
}

export const ASSESSMENT_ERROR_MESSAGES: Record<
  AssessmentErrorKind,
  { title: string; body: string }
> = {
  expired: {
    title: "We couldn't find your answers",
    body: 'Your progress is linked to the browser tab you started in. Start again: it takes under 2 minutes.',
  },
  locked: {
    title: 'Dr. Dieter has already reviewed your answers',
    body: "They can't be changed now. Your profile has everything from your call.",
  },
  invalid: {
    title: "That answer couldn't be saved",
    body: 'Please check your choice and try again.',
  },
  other: {
    title: "Your answer wasn't saved",
    body: 'Please check your connection and try again.',
  },
};
