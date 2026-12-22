'use client';

import type { ReactNode, Ref } from 'react';

import { ChipButton } from '@/components/ui/ChipButton';
import { InfoIcon } from '@/components/ui/icons';
import { SelectField } from '@/components/ui/SelectField';
import { TextareaField } from '@/components/ui/TextareaField';
import { TextField } from '@/components/ui/TextField';

import { parseNumber, type EntryErrors, type EntryForm } from '../entry-form';
import { dateKey, dateOptions, timeOptions, toTakenAt } from '../entry-time';
import { FEELINGS, type Feeling } from '../schemas';
import { fromKg, NOTE_MAX_LENGTH, toKg, type WeightUnit } from '../units';
import { WeightField } from './WeightField';

const FEELING_LABELS: Record<Feeling, string> = {
  great: 'Great',
  good: 'Good',
  okay: 'Okay',
  tired: 'Tired',
  low: 'Low',
};

/** "Waist … Optional": the visible heading row; the field's own label says it for screen readers. */
function OptionalHeading({ children }: { children: string }) {
  return (
    <div aria-hidden="true" className="flex items-baseline justify-between">
      <span className="text-body font-bold text-heading">{children}</span>
      <span className="text-caption text-muted">Optional</span>
    </div>
  );
}

type EntryFieldsProps = {
  form: EntryForm;
  onChange: (patch: Partial<EntryForm>) => void;
  errors: EntryErrors;
  unit: WeightUnit;
  onUnitChange: (unit: WeightUnit) => void;
  now: Date;
  /** The entry's own day and time when editing, kept even if older than the list. */
  keep?: { date: Date; time: string };
  weightHint?: ReactNode;
  isWeightFlagged?: boolean;
  weightRef?: Ref<HTMLInputElement>;
  /** Under the weight: the quick check (WJ·03). */
  afterWeight?: ReactNode;
};

/** The fields of WJ·02 and WJ·06: weight, when, waist, how they feel and a note. */
export function EntryFields({
  form,
  onChange,
  errors,
  unit,
  onUnitChange,
  now,
  keep,
  weightHint,
  isWeightFlagged,
  weightRef,
  afterWeight,
}: EntryFieldsProps) {
  const dates = dateOptions(now, keep?.date);
  const keepTime = keep && dateKey(keep.date) === form.date ? keep.time : undefined;
  const times = timeOptions(form.date, now, keepTime);

  // The typed weight follows the unit, so it stays the same weight.
  function changeUnit(next: WeightUnit) {
    const value = parseNumber(form.weight);
    if (!Number.isNaN(value)) onChange({ weight: fromKg(toKg(value, unit), next).toFixed(1) });
    onUnitChange(next);
  }

  // A day picked as today can't keep a time that hasn't come yet.
  function changeDate(date: string) {
    const isFuture = toTakenAt(date, form.time).getTime() > now.getTime();
    const last = timeOptions(date, now).at(-1)?.value;
    onChange({ date, ...(isFuture && last ? { time: last } : {}) });
  }

  return (
    <>
      <WeightField
        value={form.weight}
        onChange={(weight) => onChange({ weight })}
        unit={unit}
        onUnitChange={changeUnit}
        hint={weightHint}
        error={errors.weight}
        isFlagged={isWeightFlagged}
        inputRef={weightRef}
      />
      {afterWeight}
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,0.6fr)]">
        <SelectField
          label="Date"
          options={dates}
          value={form.date}
          onChange={(event) => changeDate(event.target.value)}
        />
        <SelectField
          label="Time"
          options={times}
          value={form.time}
          onChange={(event) => onChange({ time: event.target.value })}
        />
      </div>
      <div className="flex flex-col gap-2">
        <OptionalHeading>Waist</OptionalHeading>
        <div className="flex flex-col gap-3 md:flex-row md:items-start">
          <TextField
            label="Waist in cm, optional"
            labelClassName="sr-only"
            className="md:w-45 [&>div]:mt-0"
            inputMode="decimal"
            autoComplete="off"
            placeholder="e.g. 105"
            suffix="cm"
            value={form.waist}
            onChange={(event) => onChange({ waist: event.target.value })}
            error={errors.waist}
          />
          <p className="flex flex-1 items-start gap-2 text-caption text-muted md:mt-3">
            <InfoIcon className="mt-0.5 size-4 shrink-0" />
            Measure at belly-button level, breathing out normally.
          </p>
        </div>
      </div>
      <fieldset className="flex flex-col gap-3">
        <legend className="text-body font-bold text-heading">How are you feeling?</legend>
        <div className="flex flex-wrap gap-2">
          {FEELINGS.map((feeling) => {
            const isSelected = form.feeling === feeling;
            return (
              <ChipButton
                key={feeling}
                isSelected={isSelected}
                onClick={() => onChange({ feeling: isSelected ? null : feeling })}
                // WJ·02: the choice is outlined in the heading colour, not filled.
                className={
                  isSelected ? 'border-2 border-heading bg-background text-heading' : 'text-heading'
                }
              >
                {FEELING_LABELS[feeling]}
              </ChipButton>
            );
          })}
        </div>
      </fieldset>
      <div className="flex flex-col gap-2">
        <OptionalHeading>Note</OptionalHeading>
        <TextareaField
          label="Note, optional"
          labelClassName="sr-only"
          textareaClassName="mt-0"
          placeholder="Anything worth remembering? Sleep, meals, a busy week…"
          rows={3}
          maxLength={NOTE_MAX_LENGTH}
          value={form.note}
          onChange={(event) => onChange({ note: event.target.value })}
          error={errors.note}
        />
      </div>
    </>
  );
}

export { FEELING_LABELS };
