'use client';

import { useState } from 'react';
import { z } from 'zod';

import { EyeOffIcon, LockIcon } from '@/components/ui/icons';
import { QuestionFrame } from '@/components/ui/QuestionFrame';
import { Radio } from '@/components/ui/Radio';

import { useQuestionFlow, type QuestionProps } from '../hooks/useQuestionFlow';

/** Q6 (P2·07): eating to cope, with "Prefer not to say" when the API allows it. */
export function EmotionalQuestion(props: QuestionProps) {
  const flow = useQuestionFlow(props);
  const [choice, setChoice] = useState(() => z.string().safeParse(flow.savedValue).data ?? null);
  const frame = flow.frame(choice ?? undefined);

  return (
    <QuestionFrame
      {...frame}
      canContinue={choice !== null}
      onContinue={() => void flow.goOn(choice)}
    >
      <div className="flex items-center gap-4 rounded-lg bg-slate-200 p-4">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-background text-heading">
          <LockIcon className="size-5" />
        </span>
        <p className="text-body-compact text-foreground">
          <strong className="font-bold text-heading">This stays between you and Dr. Dieter.</strong>{' '}
          It helps shape care that fits you — no judgement, ever.
        </p>
      </div>

      <div
        role="radiogroup"
        aria-labelledby={flow.titleId}
        className="mt-8 grid gap-y-8 @lg:grid-cols-2 @lg:gap-x-4 @lg:gap-y-9"
      >
        {(props.question.options ?? []).map((option) => (
          <Radio
            key={option.value}
            name={props.questionKey}
            value={option.value}
            label={option.label}
            checked={choice === option.value}
            onChange={() => {
              setChoice(option.value);
              flow.save(option.value);
            }}
            className="justify-self-start"
          />
        ))}
      </div>

      {props.question.allowPreferNotToSay && (
        <button
          type="button"
          disabled={frame.isContinuing}
          onClick={() => void flow.goOn(null)}
          className="mt-8 inline-flex h-10 items-center gap-2 rounded-md border border-dashed border-navy-500 px-4 text-body font-bold text-heading hover:bg-action-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus @lg:mt-12"
        >
          <EyeOffIcon className="size-5" />
          Prefer not to say
        </button>
      )}
    </QuestionFrame>
  );
}
