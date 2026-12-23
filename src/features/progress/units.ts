/** kg or lb: weights are stored in kg; the member picks how they see and type them. */
export const WEIGHT_UNITS = ['kg', 'lb'] as const;
export type WeightUnit = (typeof WEIGHT_UNITS)[number];

const KG_PER_LB = 0.45359237;
const TENTHS = 10;

/** The API's limits (25–400 kg) and the waist's (30–300 cm). */
export const WEIGHT_MIN_KG = 25;
export const WEIGHT_MAX_KG = 400;
export const WAIST_MIN_CM = 30;
export const WAIST_MAX_CM = 300;
export const NOTE_MAX_LENGTH = 500;

const round1 = (value: number) => Math.round(value * TENTHS) / TENTHS;

/** A kg value in the member's unit, to one decimal. */
export function fromKg(kg: number, unit: WeightUnit) {
  return round1(unit === 'kg' ? kg : kg / KG_PER_LB);
}

/** What they typed, in kg, to one decimal. */
export function toKg(value: number, unit: WeightUnit) {
  return round1(unit === 'kg' ? value : value * KG_PER_LB);
}

/** "98.6" */
export function formatNumber(kg: number, unit: WeightUnit) {
  return fromKg(kg, unit).toFixed(1);
}

/** "98.6 kg" */
export function formatWeight(kg: number, unit: WeightUnit) {
  return `${formatNumber(kg, unit)} ${unit}`;
}

/** "−0.7", "+0.4", "0.0": a change between entries, signed. */
export function formatChange(kg: number, unit: WeightUnit) {
  const value = fromKg(Math.abs(kg), unit).toFixed(1);
  if (fromKg(kg, unit) === 0) return value;
  return `${kg < 0 ? '−' : '+'}${value}`;
}

/** The unit's limits, for the form's error message. */
export function weightLimits(unit: WeightUnit) {
  return {
    min: Math.ceil(fromKg(WEIGHT_MIN_KG, unit)),
    max: Math.floor(fromKg(WEIGHT_MAX_KG, unit)),
  };
}
