import { useId } from 'react';

import { Radio } from '@/components/ui/Radio';

import { SAFETY_CHECK } from '../content';

type SafetyQuestionProps = {
  questionKey: string;
  text: string;
  /** true = "Yes", false = "No", undefined = not answered yet. */
  value: boolean | undefined;
  onChange: (value: boolean) => void;
};

/**
 * One safety question: the question, then Yes / No (side by side from tablets up). A labelled
 * radio group rather than a fieldset, whose legend can't sit in a flex row.
 */
export function SafetyQuestion({ questionKey, text, value, onChange }: SafetyQuestionProps) {
  const labelId = useId();

  return (
    <div
      role="radiogroup"
      aria-labelledby={labelId}
      className="flex flex-col gap-3 py-5 first:pt-0 last:pb-0 md:flex-row md:items-center md:justify-between md:gap-6"
    >
      <p id={labelId} className="text-body-md font-semibold text-heading">
        {text}
      </p>
      <div className="flex shrink-0 gap-8">
        <Radio
          name={questionKey}
          label={SAFETY_CHECK.yes}
          checked={value === true}
          onChange={() => onChange(true)}
        />
        <Radio
          name={questionKey}
          label={SAFETY_CHECK.no}
          checked={value === false}
          onChange={() => onChange(false)}
        />
      </div>
    </div>
  );
}
