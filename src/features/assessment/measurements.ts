import { z } from 'zod';

import { bodyValueSchema, cmToFeetInches, kgToLb, type Units } from './body';
import type { LatestAssessment } from './schemas';

export type Measurement = { label: string; value: string; note?: string };

const CM_PER_INCH = 2.54;

/** Dr. Dieter's "measurements" question on the call (references/api-reference.md). */
const callMeasurementsSchema = z
  .object({ waistCm: z.number(), bloodPressure: z.string() })
  .partial();

function lengthText(cm: number, units: Units) {
  return units === 'metric' ? `${cm} cm` : `${Math.round(cm / CM_PER_INCH)} in`;
}

function heightText(cm: number, units: Units) {
  if (units === 'metric') return `${cm} cm`;
  const { feet, inches } = cmToFeetInches(cm);
  return `${feet} ft ${inches} in`;
}

function weightText(kg: number, units: Units) {
  return units === 'metric' ? `${kg} kg` : `${Math.round(kgToLb(kg))} lb`;
}

/** "Your measurements" on a report, in the units they answered in; unknown ones are left out. */
export function measurementsOf({ assessment, profile }: LatestAssessment): Measurement[] {
  const answerTo = (key: string) =>
    assessment.answers?.find((answer) => answer.questionKey === key)?.value;
  const units = bodyValueSchema.safeParse(answerTo('body')).data?.units ?? 'metric';
  const { waistCm, bloodPressure } =
    callMeasurementsSchema.safeParse(answerTo('measurements')).data ?? {};
  const { heightCm, weightKg, bmi, goalWeightKg } = profile.measurements ?? {};
  const toLose = weightKg !== undefined && goalWeightKg !== undefined ? weightKg - goalWeightKg : 0;

  return [
    ...(heightCm ? [{ label: 'Height', value: heightText(heightCm, units) }] : []),
    ...(weightKg ? [{ label: 'Weight (start)', value: weightText(weightKg, units) }] : []),
    ...(bmi ? [{ label: 'BMI', value: String(bmi), note: 'from height & weight' }] : []),
    ...(waistCm ? [{ label: 'Waist', value: lengthText(waistCm, units) }] : []),
    ...(bloodPressure ? [{ label: 'Blood pressure', value: bloodPressure }] : []),
    ...(goalWeightKg
      ? [
          {
            label: 'Target weight',
            value: weightText(goalWeightKg, units),
            ...(toLose > 0 && { note: `−${weightText(toLose, units)}, step by step` }),
          },
        ]
      : []),
  ];
}
