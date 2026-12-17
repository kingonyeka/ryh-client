import { measurementsOf } from './measurements';
import type { LatestAssessment } from './schemas';
import { makeProfile } from './test-data';

function latest(units: 'metric' | 'imperial', isAfterCall = true): LatestAssessment {
  return {
    assessment: {
      id: 'asm-1',
      answers: [
        {
          questionKey: 'body',
          skipped: false,
          value: { heightCm: 170, weightKg: 105, dateOfBirth: '1984-03-14', units },
        },
        ...(isAfterCall
          ? [
              {
                questionKey: 'measurements',
                skipped: false,
                value: { waistCm: 108, goalWeightKg: 85, bloodPressure: '138/88' },
              },
            ]
          : []),
      ],
    },
    profile: makeProfile({
      measurements: {
        heightCm: 170,
        weightKg: 105,
        bmi: 36.3,
        ...(isAfterCall && { goalWeightKg: 85 }),
      },
    }),
  };
}

const rows = (answer: LatestAssessment) =>
  measurementsOf(answer).map(({ label, value, note }) => [label, value, note].filter(Boolean));

describe('measurementsOf', () => {
  it("adds Dr. Dieter's measurements to the member's own", () => {
    expect(rows(latest('metric'))).toEqual([
      ['Height', '170 cm'],
      ['Weight (start)', '105 kg'],
      ['BMI', '36.3', 'from height & weight'],
      ['Waist', '108 cm'],
      ['Blood pressure', '138/88'],
      ['Target weight', '85 kg', '−20 kg, step by step'],
    ]);
  });

  it('uses the units they answered in', () => {
    expect(rows(latest('imperial')).map(([, value]) => value)).toEqual([
      '5 ft 7 in',
      '231 lb',
      '36.3',
      '43 in',
      '138/88',
      '187 lb',
    ]);
  });

  it('leaves out what is not known', () => {
    expect(rows(latest('metric', false)).map(([label]) => label)).toEqual([
      'Height',
      'Weight (start)',
      'BMI',
    ]);
    expect(measurementsOf({ assessment: { id: 'asm-1' }, profile: makeProfile() })).toEqual([]);
  });
});
