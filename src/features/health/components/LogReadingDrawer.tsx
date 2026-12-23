'use client';

import { useId, useState } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Drawer } from '@/components/ui/Drawer';
import { ArrowRightIcon } from '@/components/ui/icons';
import { SelectField } from '@/components/ui/SelectField';
import { TextareaField } from '@/components/ui/TextareaField';
import { TextField } from '@/components/ui/TextField';
import {
  dateKey,
  dateOptions,
  roundedNow,
  timeKey,
  timeOptions,
  toTakenAt,
} from '@/features/progress';
import { getErrorCode } from '@/lib/api-client';

import { useLogReading } from '../hooks/useHealth';
import {
  checkReading,
  READING_KINDS,
  readingNumber,
  rejectedReading,
  type ReadingErrors,
  type ReadingKind,
} from '../readings';
import type { Reading } from '../schemas';

const NOTE_MAX = 500;
const IN_FUTURE = 'measured_in_future';

type LogReadingDrawerProps = {
  isOpen: boolean;
  onClose: () => void;
  kind: ReadingKind;
  /** The task it's for, e.g. "Log your blood pressure each morning". */
  task?: string;
  onSaved: (reading: Reading) => void;
};

/** One opening: its own numbers, time and Idempotency-Key. */
function ReadingForm({ isOpen, kind, task, onClose, onSaved }: LogReadingDrawerProps) {
  const formId = useId();
  const limits = READING_KINDS[kind];
  const isPressure = kind === 'blood_pressure';
  const [now] = useState(() => new Date());
  const [idempotencyKey] = useState(() => crypto.randomUUID());
  const [value, setValue] = useState('');
  const [value2, setValue2] = useState('');
  const [date, setDate] = useState(() => dateKey(roundedNow(now)));
  const [time, setTime] = useState(() => timeKey(roundedNow(now)));
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<ReadingErrors>({});
  const log = useLogReading();
  const shown = { ...rejectedReading(log.error), ...errors };
  const times = timeOptions(date, now, time);

  function handleSubmit() {
    const found = checkReading(kind, value, value2);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    log.mutate(
      {
        kind,
        value: readingNumber(value),
        ...(isPressure && { value2: readingNumber(value2) }),
        ...(note.trim() && { note: note.trim() }),
        measuredAt: toTakenAt(date, time).toISOString(),
        idempotencyKey,
      },
      { onSuccess: onSaved },
    );
  }

  const failed = log.isError && Object.keys(rejectedReading(log.error)).length === 0;

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      eyebrow={task ?? 'New reading'}
      title={`Log your ${limits.label.toLowerCase()}`}
      footer={
        <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-3">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form={formId} isLoading={log.isPending} loadingLabel="Saving…">
            Save reading
            <ArrowRightIcon className="size-5" />
          </Button>
        </div>
      }
    >
      <form
        id={formId}
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          handleSubmit();
        }}
        className="flex flex-col gap-5"
      >
        <div className={isPressure ? 'grid grid-cols-2 gap-3' : undefined}>
          <TextField
            label={isPressure ? 'Top number (systolic)' : `${limits.label} (${limits.unit})`}
            inputMode="decimal"
            autoComplete="off"
            value={value}
            onChange={(event) => {
              setValue(event.target.value);
              setErrors(({ value: _value, ...rest }) => rest);
            }}
            error={shown.value}
          />
          {isPressure && (
            <TextField
              label="Bottom number (diastolic)"
              inputMode="decimal"
              autoComplete="off"
              value={value2}
              onChange={(event) => {
                setValue2(event.target.value);
                setErrors(({ value2: _value2, ...rest }) => rest);
              }}
              error={shown.value2}
            />
          )}
        </div>
        {isPressure && <p className="-mt-2 text-caption text-muted">In mmHg, e.g. 128 over 82.</p>}
        <div className="grid gap-3 sm:grid-cols-2">
          <SelectField
            label="Date"
            options={dateOptions(now)}
            value={date}
            onChange={(event) => setDate(event.target.value)}
          />
          <SelectField
            label="Time"
            options={times}
            value={
              times.some((option) => option.value === time) ? time : (times.at(-1)?.value ?? time)
            }
            onChange={(event) => setTime(event.target.value)}
          />
        </div>
        <TextareaField
          label="Note (optional)"
          maxLength={NOTE_MAX}
          value={note}
          onChange={(event) => setNote(event.target.value)}
          hint="For example, after a walk or before coffee."
        />
        {failed && (
          <Alert tone="error" title="That reading didn’t save">
            {getErrorCode(log.error) === IN_FUTURE
              ? 'That time hasn’t happened yet. Pick an earlier one.'
              : 'Please check your connection and try again.'}
          </Alert>
        )}
      </form>
    </Drawer>
  );
}

/**
 * C·A4's "Log a reading": a blood-pressure (or other) reading for the health record. Each
 * opening starts clean, with a new key, so retries of one save never make two readings.
 */
export function LogReadingDrawer(props: LogReadingDrawerProps) {
  const [opening, setOpening] = useState(props.isOpen ? 1 : 0);
  const [wasOpen, setWasOpen] = useState(props.isOpen);
  if (props.isOpen !== wasOpen) {
    setWasOpen(props.isOpen);
    if (props.isOpen) setOpening(opening + 1);
  }
  return <ReadingForm key={opening} {...props} />;
}
