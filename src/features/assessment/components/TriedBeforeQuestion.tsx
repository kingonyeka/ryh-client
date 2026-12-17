'use client';

import { QuestionFrame } from '@/components/ui/QuestionFrame';
import { useState } from 'react';

import { useQuestionFlow, type QuestionProps } from '../hooks/useQuestionFlow';
import { multiChoiceSchema } from '../schemas';

import { MultiChoice, SelectedCount } from './MultiChoice';

// Ticks wait for a pause, so quick ticking sends one request.
const SAVE_DELAY_MS = 500;

/** Q3 (P2·04): everything tried before, or "Nothing yet". */
export function TriedBeforeQuestion(props: QuestionProps) {
  const flow = useQuestionFlow(props);
  const [selected, setSelected] = useState(
    () => multiChoiceSchema.safeParse(flow.savedValue).data ?? [],
  );
  const answer = selected.length > 0 ? selected : undefined;

  return (
    <QuestionFrame
      {...flow.frame(answer)}
      canContinue={answer !== undefined}
      onContinue={() => void flow.goOn(selected)}
      actionsCentre={<SelectedCount count={selected.length} />}
    >
      <MultiChoice
        labelledBy={flow.titleId}
        options={props.question.options ?? []}
        value={selected}
        onChange={(next) => {
          setSelected(next);
          if (next.length > 0) flow.save(next, SAVE_DELAY_MS);
        }}
      />
    </QuestionFrame>
  );
}
