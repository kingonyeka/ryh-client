'use client';

import { useId, useState } from 'react';

import { InfoIcon } from '@/components/ui/icons';
import { QuestionFrame } from '@/components/ui/QuestionFrame';
import { Radio } from '@/components/ui/Radio';
import { TextField } from '@/components/ui/TextField';

import {
  conditionAnswerOf,
  conditionDraftFrom,
  PRESCRIBED,
  readConditionFields,
  type ConditionDraft,
} from '../condition';
import { useQuestionFlow, type QuestionProps } from '../hooks/useQuestionFlow';

// Radios save at once; the medication name after a pause in typing.
const NAME_SAVE_DELAY_MS = 800;

function isYesNo(value: string): value is 'yes' | 'no' {
  return value === 'yes' || value === 'no';
}

/** Q4 (P2·05): yes or no, and when yes, the medication follow-up. */
export function BloodPressureQuestion(props: QuestionProps) {
  const flow = useQuestionFlow(props);
  const medicationLabelId = useId();
  const fields = readConditionFields(props.question.fields);
  const [draft, setDraft] = useState(() => conditionDraftFrom(flow.savedValue));
  const answer = conditionAnswerOf(draft);

  function update(patch: Partial<ConditionDraft>, delayMs = 0) {
    const next = { ...draft, ...patch };
    setDraft(next);
    const nextAnswer = conditionAnswerOf(next);
    if (nextAnswer) flow.save(nextAnswer, delayMs);
  }

  const yesNo = (props.question.options ?? []).filter((option) => isYesNo(option.value));

  return (
    <QuestionFrame
      {...flow.frame(answer)}
      canContinue={answer !== undefined}
      onContinue={() => void flow.goOn(answer)}
    >
      <div
        role="radiogroup"
        aria-labelledby={flow.titleId}
        className="grid gap-2 pt-2 @lg:grid-cols-2 @lg:gap-4"
      >
        {yesNo.map((option) => (
          <Radio
            key={option.value}
            name={`${props.questionKey}-answer`}
            value={option.value}
            label={option.label}
            checked={draft.answer === option.value}
            onChange={() => isYesNo(option.value) && update({ answer: option.value })}
            className="justify-self-start"
          />
        ))}
      </div>

      {draft.answer === 'yes' && (
        <div className="mt-6 rounded-lg border border-l-4 border-border border-l-primary px-4 py-6 @lg:px-6 @lg:pt-7">
          <p id={medicationLabelId} className="text-body-md font-bold text-heading">
            {fields.medication.prompt}
          </p>
          <div
            role="radiogroup"
            aria-labelledby={medicationLabelId}
            className="mt-5 flex flex-wrap gap-x-10 gap-y-4"
          >
            {fields.medication.options.map((option) => (
              <Radio
                key={option.value}
                name={`${props.questionKey}-medication`}
                value={option.value}
                label={option.label}
                checked={draft.medication === option.value}
                onChange={() => update({ medication: option.value })}
                className="justify-self-start"
              />
            ))}
          </div>
          {draft.medication === PRESCRIBED && (
            <TextField
              className="mt-8"
              label={fields.medicationName.prompt}
              maxLength={fields.medicationName.maxLength}
              value={draft.medicationName}
              onChange={(event) =>
                update({ medicationName: event.target.value }, NAME_SAVE_DELAY_MS)
              }
            />
          )}
        </div>
      )}

      <p className="mt-4 flex items-center gap-2 text-body-sm text-muted">
        <InfoIcon className="size-4" />
        Not sure? Pick &quot;No&quot; — you can mention it on the call.
      </p>
    </QuestionFrame>
  );
}
