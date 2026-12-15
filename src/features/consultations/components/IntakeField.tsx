import { useId } from 'react';

import { Radio } from '@/components/ui/Radio';
import { TextareaField } from '@/components/ui/TextareaField';
import { TextField } from '@/components/ui/TextField';

import type { IntakeQuestion } from '../schemas';

const OPTIONS: Record<string, { value: string; label: string }[]> = {
  yes_no: [
    { value: 'yes', label: 'Yes' },
    { value: 'no', label: 'No' },
  ],
  scale: ['1', '2', '3', '4', '5'].map((value) => ({ value, label: value })),
};

type IntakeFieldProps = {
  question: IntakeQuestion;
  value: string;
  error?: string;
  onChange: (value: string) => void;
  /** They've left the field, or picked an option: time to save it. */
  onSettle: (value: string) => void;
};

/** One of Dr. Dieter's questions, as the kind of field it asks for. */
export function IntakeField({ question, value, error, onChange, onSettle }: IntakeFieldProps) {
  const id = useId();
  const { kind, prompt, helpText, required } = question;
  const label = required ? prompt : `${prompt} (optional)`;
  const options = OPTIONS[kind];

  if (options) {
    const hintId = helpText ? `${id}-hint` : undefined;
    const errorId = error ? `${id}-error` : undefined;
    return (
      <fieldset aria-describedby={[hintId, errorId].filter(Boolean).join(' ') || undefined}>
        <legend className="text-body font-bold text-heading">{label}</legend>
        <div className="mt-3 flex flex-wrap gap-x-6 gap-y-5">
          {options.map((option) => (
            <Radio
              key={option.value}
              name={id}
              label={option.label}
              value={option.value}
              checked={value === option.value}
              onChange={() => {
                onChange(option.value);
                onSettle(option.value);
              }}
            />
          ))}
        </div>
        {helpText && (
          <p id={hintId} className="mt-3 text-caption text-muted">
            {helpText}
          </p>
        )}
        {error && (
          <p id={errorId} className="mt-2 text-caption text-error-field">
            {error}
          </p>
        )}
      </fieldset>
    );
  }

  const field = {
    label,
    value,
    error,
    hint: helpText ?? undefined,
    onBlur: () => onSettle(value),
  };
  if (kind === 'long_text') {
    return <TextareaField {...field} onChange={(event) => onChange(event.target.value)} />;
  }
  return (
    <TextField
      {...field}
      inputMode={kind === 'number' ? 'decimal' : undefined}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}
