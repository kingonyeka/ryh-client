'use client';

import { QuestionFrame } from '@/components/ui/QuestionFrame';
import { useState } from 'react';
import { z } from 'zod';

import { useQuestionFlow, type QuestionProps } from '../hooks/useQuestionFlow';
import { ScaleChoice } from './ScaleChoice';

const scaleValueSchema = z.coerce.number().int().min(1);

/** Q5 (P2·06): how often they eat late; saves the moment a stop is picked. */
export function LateEatingQuestion(props: QuestionProps) {
  const flow = useQuestionFlow(props);
  const [value, setValue] = useState(
    () => scaleValueSchema.safeParse(flow.savedValue).data ?? null,
  );

  return (
    <QuestionFrame
      {...flow.frame(value ?? undefined)}
      canContinue={value !== null}
      onContinue={() => void flow.goOn(value)}
    >
      <ScaleChoice
        name={props.questionKey}
        labelledBy={flow.titleId}
        options={props.question.options ?? []}
        value={value}
        onChange={(next) => {
          setValue(next);
          flow.save(next);
        }}
      />
    </QuestionFrame>
  );
}
