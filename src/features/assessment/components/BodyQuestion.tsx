'use client';

import { useId, useState, type ChangeEvent } from 'react';

import { QuestionFrame } from '@/components/ui/QuestionFrame';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { TextField } from '@/components/ui/TextField';
import { getFieldErrors } from '@/lib/api-client';

import {
  bodyDraftFrom,
  bodyFieldOf,
  readBody,
  readBodyLimits,
  withUnits,
  type BodyDraft,
  type BodyErrors,
  type BodyField,
  type Units,
} from '../body';
import { useQuestionFlow, type QuestionProps } from '../hooks/useQuestionFlow';
import { useTodayIso } from '../hooks/useTodayIso';

import { BmiCard } from './BmiCard';

// Typing saves after a pause; a units switch saves at once.
const SAVE_DELAY_MS = 800;

const UNIT_OPTIONS = [
  { value: 'imperial', label: 'ft · lb' },
  { value: 'metric', label: 'cm · kg' },
] as const;

/** The API's `validation_failed` messages, by field. */
function apiErrorsOf(error: unknown): BodyErrors {
  const errors: BodyErrors = {};
  for (const [field, message] of Object.entries(getFieldErrors(error))) {
    const bodyField = bodyFieldOf(field);
    if (bodyField) errors[bodyField] = message;
  }
  return errors;
}

type ImperialHeightProps = {
  feet: string;
  inches: string;
  error?: string;
  onChange: (patch: Pick<BodyDraft, 'heightFt'> | Pick<BodyDraft, 'heightIn'>) => void;
  onBlur: () => void;
};

/** Height in feet and inches: two fields under one label (not designed). */
function ImperialHeight({ feet, inches, error, onChange, onBlur }: ImperialHeightProps) {
  const errorId = useId();
  const fieldProps = {
    inputMode: 'numeric' as const,
    labelClassName: 'sr-only',
    onBlur,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error ? errorId : undefined,
  };

  return (
    <fieldset>
      <legend className="text-body font-bold text-heading">Height</legend>
      <div className="grid grid-cols-2 gap-3">
        <TextField
          {...fieldProps}
          label="Feet"
          suffix="ft"
          value={feet}
          onChange={(event) => onChange({ heightFt: event.target.value })}
        />
        <TextField
          {...fieldProps}
          label="Inches"
          suffix="in"
          value={inches}
          onChange={(event) => onChange({ heightIn: event.target.value })}
        />
      </div>
      {error && (
        <p id={errorId} className="mt-2 text-caption text-error-field">
          {error}
        </p>
      )}
    </fieldset>
  );
}

/** Q2 (P2·03): height, weight and date of birth, with the BMI as they type. */
export function BodyQuestion(props: QuestionProps) {
  const flow = useQuestionFlow(props);
  const today = useTodayIso();
  const unitsLabelId = useId();
  const limits = readBodyLimits(props.question.fields);
  const [draft, setDraft] = useState(() => bodyDraftFrom(flow.savedValue));
  const [touched, setTouched] = useState<ReadonlySet<BodyField>>(() => new Set());

  const reading = readBody(draft, limits, today);
  const apiErrors = apiErrorsOf(flow.saveError);
  const errorFor = (field: BodyField) =>
    (touched.has(field) ? reading.errors[field] : undefined) ?? apiErrors[field];

  function apply(next: BodyDraft, delayMs: number) {
    setDraft(next);
    const { value } = readBody(next, limits, today);
    if (value) flow.save(value, delayMs);
  }

  const handleText =
    (key: 'heightCm' | 'weight' | 'dateOfBirth') => (event: ChangeEvent<HTMLInputElement>) =>
      apply({ ...draft, [key]: event.target.value }, SAVE_DELAY_MS);
  const touch = (field: BodyField) => () => setTouched((previous) => new Set(previous).add(field));

  return (
    <QuestionFrame
      {...flow.frame(reading.value)}
      canContinue={reading.value !== undefined}
      onContinue={() => void flow.goOn(reading.value)}
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <span id={unitsLabelId} className="text-body text-muted">
          Units
        </span>
        <SegmentedControl<Units>
          name="units"
          labelledBy={unitsLabelId}
          options={UNIT_OPTIONS}
          value={draft.units}
          onChange={(units) => apply(withUnits(draft, units), 0)}
        />
      </div>

      <div className="mt-6 grid gap-4 @lg:grid-cols-2">
        {draft.units === 'metric' ? (
          <TextField
            label="Height"
            suffix="cm"
            inputMode="decimal"
            value={draft.heightCm}
            onChange={handleText('heightCm')}
            onBlur={touch('height')}
            error={errorFor('height')}
          />
        ) : (
          <ImperialHeight
            feet={draft.heightFt}
            inches={draft.heightIn}
            error={errorFor('height')}
            onChange={(patch) => apply({ ...draft, ...patch }, SAVE_DELAY_MS)}
            onBlur={touch('height')}
          />
        )}
        <TextField
          label="Weight"
          suffix={draft.units === 'metric' ? 'kg' : 'lb'}
          inputMode="decimal"
          value={draft.weight}
          onChange={handleText('weight')}
          onBlur={touch('weight')}
          error={errorFor('weight')}
        />
        <TextField
          label="Date of birth"
          type="date"
          autoComplete="bday"
          max={today}
          hint={`You need to be ${limits.minAge} or over.`}
          value={draft.dateOfBirth}
          onChange={handleText('dateOfBirth')}
          onBlur={touch('dateOfBirth')}
          error={errorFor('dateOfBirth')}
        />
      </div>

      {reading.bmi !== undefined && (
        <div className="mt-6">
          <BmiCard bmi={reading.bmi} />
        </div>
      )}
    </QuestionFrame>
  );
}
