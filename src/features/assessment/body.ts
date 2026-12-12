import { z } from 'zod';

// Q2 "How tall are you, and what do you weigh today?". The API always takes metric values plus
// the units they were typed in (references/api-reference.md → `body`).

export type Units = 'imperial' | 'metric';
/** User: ft · lb first and selected by default (US clinic, USD prices). */
export const DEFAULT_UNITS: Units = 'imperial';

export type BodyValue = {
  heightCm: number;
  weightKg: number;
  dateOfBirth: string;
  units: Units;
};

export const bodyValueSchema = z.object({
  heightCm: z.number(),
  weightKg: z.number(),
  dateOfBirth: z.string(),
  units: z.enum(['imperial', 'metric']).catch('metric'),
});

/** What's typed, as typed: the strings for the units on screen. */
export type BodyDraft = {
  units: Units;
  heightCm: string;
  heightFt: string;
  heightIn: string;
  /** In kg or lb, depending on `units`. */
  weight: string;
  dateOfBirth: string;
};

export type BodyField = 'height' | 'weight' | 'dateOfBirth';
export type BodyErrors = Partial<Record<BodyField, string>>;

const CM_PER_INCH = 2.54;
const INCHES_PER_FOOT = 12;
const KG_PER_LB = 0.45359237;
const DECIMAL_PLACES = 10;

// The API's limits (question `fields`), with the documented values if they're missing.
const rangeSchema = z.object({ min: z.number(), max: z.number() });
const bodyFieldsSchema = z.object({
  heightCm: rangeSchema.catch({ min: 100, max: 250 }),
  weightKg: rangeSchema.catch({ min: 30, max: 350 }),
  dateOfBirth: z.object({ minAge: z.number() }).catch({ minAge: 18 }),
});
// The API also refuses ages over 110 (consultation question-bank.ts).
const MAX_AGE = 110;

export type BodyLimits = {
  heightCm: { min: number; max: number };
  weightKg: { min: number; max: number };
  minAge: number;
};

export function readBodyLimits(fields: unknown): BodyLimits {
  const parsed = bodyFieldsSchema.safeParse(fields).data ?? bodyFieldsSchema.parse({});
  return {
    heightCm: parsed.heightCm,
    weightKg: parsed.weightKg,
    minAge: parsed.dateOfBirth.minAge,
  };
}

const round1 = (n: number) => Math.round(n * DECIMAL_PLACES) / DECIMAL_PLACES;

export function feetInchesToCm(feet: number, inches: number) {
  return (feet * INCHES_PER_FOOT + inches) * CM_PER_INCH;
}

export function cmToFeetInches(cm: number) {
  const totalInches = Math.round(cm / CM_PER_INCH);
  return { feet: Math.floor(totalInches / INCHES_PER_FOOT), inches: totalInches % INCHES_PER_FOOT };
}

export const lbToKg = (lb: number) => lb * KG_PER_LB;
export const kgToLb = (kg: number) => kg / KG_PER_LB;

/** Rounded as the API rounds it. */
export function bmiOf(heightCm: number, weightKg: number) {
  return round1(weightKg / (heightCm / 100) ** 2);
}

// Shown in green (user, 2026-12-12). Below 18.5 is underweight, so it isn't green either.
const HEALTHY_BMI_MIN = 18.5;
const HEALTHY_BMI_MAX = 25;

export function isHealthyBmi(bmi: number) {
  return bmi >= HEALTHY_BMI_MIN && bmi <= HEALTHY_BMI_MAX;
}

/** Whole years on `today` (both YYYY-MM-DD), as the API counts them. */
export function ageOn(dateOfBirth: string, today: string) {
  const [by, bm, bd] = dateOfBirth.split('-').map(Number) as [number, number, number];
  const [ty, tm, td] = today.split('-').map(Number) as [number, number, number];
  return ty - by - (tm < bm || (tm === bm && td < bd) ? 1 : 0);
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

function isRealDate(value: string) {
  if (!ISO_DATE.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

/** A typed number ("70", "70.5", "70,5"), or undefined when blank or not a number. */
function parseNumber(text: string) {
  const trimmed = text.trim().replace(',', '.');
  if (trimmed === '') return undefined;
  const value = Number(trimmed);
  return Number.isFinite(value) ? value : undefined;
}

function formatNumber(value: number) {
  return String(round1(value));
}

function heightRangeText(units: Units, { min, max }: BodyLimits['heightCm']) {
  if (units === 'metric') return `${min} and ${max} cm`;
  const low = cmToFeetInches(min);
  const high = cmToFeetInches(max);
  return `${low.feet} ft ${low.inches} in and ${high.feet} ft ${high.inches} in`;
}

function weightRangeText(units: Units, { min, max }: BodyLimits['weightKg']) {
  if (units === 'metric') return `${min} and ${max} kg`;
  return `${Math.ceil(kgToLb(min))} and ${Math.floor(kgToLb(max))} lb`;
}

function readHeightCm(draft: BodyDraft) {
  if (draft.units === 'metric') return parseNumber(draft.heightCm);
  const feet = parseNumber(draft.heightFt);
  if (feet === undefined) return undefined;
  const inches = draft.heightIn.trim() === '' ? 0 : parseNumber(draft.heightIn);
  if (inches === undefined || inches < 0 || inches >= INCHES_PER_FOOT) return Number.NaN;
  return feetInchesToCm(feet, inches);
}

export type BodyReading = {
  /** The answer to send, once every field is valid. */
  value?: BodyValue;
  /** Height and weight in metric once both are valid, for the BMI. */
  bmi?: number;
  errors: BodyErrors;
};

/** Checks what's typed against the API's rules. `today` is YYYY-MM-DD (undefined: not known yet). */
export function readBody(draft: BodyDraft, limits: BodyLimits, today?: string): BodyReading {
  const errors: BodyErrors = {};

  const heightCm = readHeightCm(draft);
  const heightOk =
    heightCm !== undefined && heightCm >= limits.heightCm.min && heightCm <= limits.heightCm.max;
  if (heightCm === undefined) errors.height = 'Enter your height';
  else if (!heightOk) {
    errors.height = `Enter a height between ${heightRangeText(draft.units, limits.heightCm)}`;
  }

  const typedWeight = parseNumber(draft.weight);
  const weightKg =
    typedWeight === undefined
      ? undefined
      : draft.units === 'metric'
        ? typedWeight
        : lbToKg(typedWeight);
  const weightOk =
    weightKg !== undefined && weightKg >= limits.weightKg.min && weightKg <= limits.weightKg.max;
  if (weightKg === undefined) errors.weight = 'Enter your weight';
  else if (!weightOk) {
    errors.weight = `Enter a weight between ${weightRangeText(draft.units, limits.weightKg)}`;
  }

  const dateOfBirth = draft.dateOfBirth.trim();
  const age = isRealDate(dateOfBirth) && today ? ageOn(dateOfBirth, today) : undefined;
  if (dateOfBirth === '') errors.dateOfBirth = 'Enter your date of birth';
  else if (!isRealDate(dateOfBirth)) errors.dateOfBirth = 'Enter a real date';
  else if (age !== undefined && age < limits.minAge) {
    errors.dateOfBirth = `You need to be ${limits.minAge} or over`;
  } else if (age !== undefined && age > MAX_AGE) {
    errors.dateOfBirth = 'Check the year of your date of birth';
  }

  const bmi =
    heightOk && weightOk && heightCm !== undefined && weightKg !== undefined
      ? bmiOf(heightCm, weightKg)
      : undefined;
  const isComplete = bmi !== undefined && age !== undefined && !errors.dateOfBirth;

  return {
    errors,
    bmi,
    value:
      isComplete && heightCm !== undefined && weightKg !== undefined
        ? {
            heightCm: round1(heightCm),
            weightKg: round1(weightKg),
            dateOfBirth,
            units: draft.units,
          }
        : undefined,
  };
}

/** The draft for a saved answer, shown in the units it was typed in. */
export function bodyDraftFrom(saved: unknown): BodyDraft {
  const parsed = bodyValueSchema.safeParse(saved);
  if (!parsed.success) {
    return {
      units: DEFAULT_UNITS,
      heightCm: '',
      heightFt: '',
      heightIn: '',
      weight: '',
      dateOfBirth: '',
    };
  }
  const { heightCm, weightKg, dateOfBirth, units } = parsed.data;
  return withUnits(
    {
      units: 'metric',
      heightCm: formatNumber(heightCm),
      heightFt: '',
      heightIn: '',
      weight: formatNumber(weightKg),
      dateOfBirth,
    },
    units,
  );
}

/** Switches units, converting whatever has been typed so nothing is lost. */
export function withUnits(draft: BodyDraft, units: Units): BodyDraft {
  if (draft.units === units) return draft;
  const weight = parseNumber(draft.weight);

  if (units === 'imperial') {
    const cm = parseNumber(draft.heightCm);
    const height = cm === undefined ? undefined : cmToFeetInches(cm);
    return {
      ...draft,
      units,
      heightFt: height ? String(height.feet) : '',
      heightIn: height ? String(height.inches) : '',
      weight: weight === undefined ? '' : String(Math.round(kgToLb(weight))),
    };
  }

  const cm = readHeightCm(draft);
  return {
    ...draft,
    units,
    heightCm: cm === undefined || Number.isNaN(cm) ? '' : String(Math.round(cm)),
    weight: weight === undefined ? '' : formatNumber(lbToKg(weight)),
  };
}

/** Which body field an API `validation_failed` error is about (e.g. "value.heightCm"). */
export function bodyFieldOf(apiField: string): BodyField | undefined {
  if (apiField.endsWith('heightCm')) return 'height';
  if (apiField.endsWith('weightKg')) return 'weight';
  if (apiField.endsWith('dateOfBirth')) return 'dateOfBirth';
  return undefined;
}
