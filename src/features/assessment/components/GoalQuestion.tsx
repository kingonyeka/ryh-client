'use client';

import { QuestionFrame } from '@/components/ui/QuestionFrame';
import { useState } from 'react';
import { z } from 'zod';

import { useQuestionFlow, type QuestionProps } from '../hooks/useQuestionFlow';

import { GoalChoice } from './GoalChoice';

/** Q1 (P2·02): one goal; it saves the moment it's picked. */
export function GoalQuestion(props: QuestionProps) {
  const flow = useQuestionFlow(props);
  const [goal, setGoal] = useState(() => z.string().safeParse(flow.savedValue).data ?? null);

  return (
    <QuestionFrame
      {...flow.frame(goal ?? undefined)}
      canContinue={goal !== null}
      onContinue={() => void flow.goOn(goal)}
    >
      <GoalChoice
        name={props.questionKey}
        labelledBy={flow.titleId}
        options={props.question.options ?? []}
        value={goal}
        onChange={(next) => {
          setGoal(next);
          flow.save(next);
        }}
      />
    </QuestionFrame>
  );
}
