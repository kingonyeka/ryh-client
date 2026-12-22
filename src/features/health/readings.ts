import { ApiError } from '@/lib/api-client';

// The kinds of reading, their units and the limits the API keeps (health.service.ts
// HEALTH_UNITS), so a typo is caught before it's sent.

type Limits = {
  label: string;
  unit: string;
  min: number;
  max: number;
  min2?: number;
  max2?: number;
};

export const READING_KINDS = {
  waist: { label: 'Waist', unit: 'cm', min: 30, max: 250 },
  steps: { label: 'Steps', unit: 'steps', min: 0, max: 100_000 },
  blood_pressure: { label: 'Blood pressure', unit: 'mmHg', min: 60, max: 260, min2: 30, max2: 160 },
  fasting_glucose: { label: 'Fasting glucose', unit: 'mg/dL', min: 20, max: 600 },
  hba1c: { label: 'HbA1c', unit: '%', min: 3, max: 20 },
  total_cholesterol: { label: 'Total cholesterol', unit: 'mg/dL', min: 50, max: 600 },
  ldl: { label: 'LDL', unit: 'mg/dL', min: 10, max: 400 },
  hdl: { label: 'HDL', unit: 'mg/dL', min: 5, max: 200 },
  triglycerides: { label: 'Triglycerides', unit: 'mg/dL', min: 10, max: 3000 },
  resting_heart_rate: { label: 'Resting heart rate', unit: 'bpm', min: 25, max: 220 },
  sleep_hours: { label: 'Sleep', unit: 'hours', min: 0, max: 24 },
} as const satisfies Record<string, Limits>;

export type ReadingKind = keyof typeof READING_KINDS;

export function isReadingKind(kind: string | null | undefined): kind is ReadingKind {
  return kind !== null && kind !== undefined && kind in READING_KINDS;
}

export type ReadingErrors = Partial<Record<'value' | 'value2', string>>;

const toNumber = (text: string) => (text.trim() === '' ? NaN : Number(text.replace(',', '.')));

/** What's wrong with the numbers typed, as the API would say it. */
export function checkReading(kind: ReadingKind, value: string, value2: string): ReadingErrors {
  const limits: Limits = READING_KINDS[kind];
  const first = toNumber(value);
  const errors: ReadingErrors = {};
  if (Number.isNaN(first)) errors.value = `Enter your ${limits.label.toLowerCase()}`;
  else if (first < limits.min || first > limits.max) {
    errors.value = `${limits.label} should be between ${limits.min} and ${limits.max} ${limits.unit}`;
  }
  if (limits.min2 !== undefined && limits.max2 !== undefined) {
    const second = toNumber(value2);
    if (Number.isNaN(second)) errors.value2 = 'Add the second (diastolic) number';
    else if (second < limits.min2 || second > limits.max2 || (!errors.value && second >= first)) {
      errors.value2 = 'Check the second (diastolic) number';
    }
  }
  return errors;
}

export const readingNumber = toNumber;

/** The API's own field messages for `400 reading_out_of_range`. */
export function rejectedReading(error: unknown): ReadingErrors {
  if (!(error instanceof ApiError) || error.code !== 'reading_out_of_range') return {};
  return Object.fromEntries(
    (error.problem.errors ?? [])
      .filter(({ field }) => field === 'value' || field === 'value2')
      .map(({ field, message }) => [field, message]),
  );
}

/** "128/82 mmHg", "104 mg/dL" */
export function formatReading(kind: ReadingKind, value: number, value2?: number | null) {
  const { unit } = READING_KINDS[kind];
  return value2 !== undefined && value2 !== null
    ? `${value}/${value2} ${unit}`
    : `${value} ${unit}`;
}
