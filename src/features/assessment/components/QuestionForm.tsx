'use client';

import type { ComponentType } from 'react';

import type { QuestionProps } from '../hooks/useQuestionFlow';
import type { BuiltQuestionKey } from '../questions';

import { BloodPressureQuestion } from './BloodPressureQuestion';
import { BodyQuestion } from './BodyQuestion';
import { EmotionalQuestion } from './EmotionalQuestion';
import { GoalQuestion } from './GoalQuestion';
import { LateEatingQuestion } from './LateEatingQuestion';
import { TriedBeforeQuestion } from './TriedBeforeQuestion';

// Each question keeps its own draft; the shared parts live in useQuestionFlow.
const QUESTION_COMPONENTS: Record<BuiltQuestionKey, ComponentType<QuestionProps>> = {
  main_goal: GoalQuestion,
  body: BodyQuestion,
  tried_before: TriedBeforeQuestion,
  high_blood_pressure: BloodPressureQuestion,
  late_eating: LateEatingQuestion,
  emotional_eating: EmotionalQuestion,
};

/** The question on screen: its answer saves as it changes; Continue waits for it. */
export function QuestionForm(props: QuestionProps) {
  const Question = QUESTION_COMPONENTS[props.questionKey];
  return <Question {...props} />;
}
