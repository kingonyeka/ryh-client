import type { EntryBody, EntryPatch } from './api';
import { dateKey, roundedNow, timeKey, toTakenAt } from './entry-time';
import type { Feeling, WeightEntry } from './schemas';
import {
  fromKg,
  NOTE_MAX_LENGTH,
  toKg,
  WAIST_MAX_CM,
  WAIST_MIN_CM,
  WEIGHT_MAX_KG,
  WEIGHT_MIN_KG,
  weightLimits,
  type WeightUnit,
} from './units';

/** What the log and edit drawers hold while the member types. */
export type EntryForm = {
  weight: string;
  date: string;
  time: string;
  waist: string;
  feeling: Feeling | null;
  note: string;
};

export type EntryErrors = Partial<Record<'weight' | 'waist' | 'note', string>>;

/** A new entry: now, nothing typed. */
export function emptyForm(now: Date): EntryForm {
  const at = roundedNow(now);
  return { weight: '', date: dateKey(at), time: timeKey(at), waist: '', feeling: null, note: '' };
}

/** An entry to edit, in the member's unit. */
export function formFromEntry(entry: WeightEntry, unit: WeightUnit): EntryForm {
  const at = new Date(entry.takenAt);
  return {
    weight: fromKg(entry.weightKg, unit).toFixed(1),
    date: dateKey(at),
    time: timeKey(at),
    waist: entry.waistCm === null ? '' : String(entry.waistCm),
    feeling: entry.feeling,
    note: entry.note ?? '',
  };
}

/** A typed number, allowing a comma for the decimal point; NaN when it isn't one. */
export function parseNumber(value: string) {
  const text = value.trim().replace(',', '.');
  return text === '' || !/^\d+(\.\d+)?$/.test(text) ? Number.NaN : Number(text);
}

/** The weight in kg, or undefined while it isn't a valid one. */
export function weightKgOf(form: EntryForm, unit: WeightUnit) {
  const value = parseNumber(form.weight);
  if (Number.isNaN(value)) return undefined;
  const kg = toKg(value, unit);
  return kg >= WEIGHT_MIN_KG && kg <= WEIGHT_MAX_KG ? kg : undefined;
}

export function validateEntry(form: EntryForm, unit: WeightUnit): EntryErrors {
  const errors: EntryErrors = {};
  if (form.weight.trim() === '') {
    errors.weight = 'Enter your weight';
  } else if (weightKgOf(form, unit) === undefined) {
    const { min, max } = weightLimits(unit);
    errors.weight = `Enter a weight between ${min} and ${max} ${unit}`;
  }
  if (form.waist.trim() !== '') {
    const waist = parseNumber(form.waist);
    if (Number.isNaN(waist) || waist < WAIST_MIN_CM || waist > WAIST_MAX_CM) {
      errors.waist = `Enter a waist between ${WAIST_MIN_CM} and ${WAIST_MAX_CM} cm`;
    }
  }
  if (form.note.trim().length > NOTE_MAX_LENGTH) {
    errors.note = `Keep the note under ${NOTE_MAX_LENGTH} characters`;
  }
  return errors;
}

/** POST /weight/entries: only what was filled in. Call after validateEntry passes. */
export function entryBody(form: EntryForm, unit: WeightUnit): EntryBody {
  const waist = parseNumber(form.waist);
  const note = form.note.trim();
  return {
    weightKg: weightKgOf(form, unit) ?? Number.NaN,
    takenAt: toTakenAt(form.date, form.time).toISOString(),
    ...(Number.isNaN(waist) ? {} : { waistCm: waist }),
    ...(form.feeling ? { feeling: form.feeling } : {}),
    ...(note ? { note } : {}),
  };
}

/** PATCH /weight/entries/:id: every field, emptied ones as null. */
export function entryPatch(form: EntryForm, unit: WeightUnit): EntryPatch {
  const waist = parseNumber(form.waist);
  const note = form.note.trim();
  return {
    weightKg: weightKgOf(form, unit) ?? Number.NaN,
    takenAt: toTakenAt(form.date, form.time).toISOString(),
    waistCm: Number.isNaN(waist) ? null : waist,
    feeling: form.feeling,
    note: note || null,
  };
}
