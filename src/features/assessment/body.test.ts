import {
  ageOn,
  bmiOf,
  isHealthyBmi,
  bodyDraftFrom,
  bodyFieldOf,
  cmToFeetInches,
  feetInchesToCm,
  kgToLb,
  lbToKg,
  readBody,
  readBodyLimits,
  withUnits,
  type BodyDraft,
} from './body';

const TODAY = '2026-12-09';
const LIMITS = readBodyLimits({
  heightCm: { min: 100, max: 250 },
  weightKg: { min: 30, max: 350 },
  dateOfBirth: { minAge: 18 },
});

const METRIC: BodyDraft = {
  units: 'metric',
  heightCm: '170',
  heightFt: '',
  heightIn: '',
  weight: '105',
  dateOfBirth: '1984-03-14',
};

const IMPERIAL: BodyDraft = {
  units: 'imperial',
  heightCm: '',
  heightFt: '5',
  heightIn: '7',
  weight: '231',
  dateOfBirth: '1984-03-14',
};

describe('conversions', () => {
  it('converts height and weight both ways', () => {
    expect(feetInchesToCm(5, 7)).toBeCloseTo(170.18);
    expect(cmToFeetInches(170)).toEqual({ feet: 5, inches: 7 });
    expect(cmToFeetInches(182.88)).toEqual({ feet: 6, inches: 0 });
    expect(lbToKg(231)).toBeCloseTo(104.78);
    expect(kgToLb(105)).toBeCloseTo(231.49);
  });

  it('works out BMI and age as the API does', () => {
    expect(bmiOf(170, 105)).toBe(36.3);
    expect(ageOn('1984-03-14', '2026-03-13')).toBe(41);
    expect(ageOn('1984-03-14', '2026-03-14')).toBe(42);
    expect(ageOn('1984-12-20', TODAY)).toBe(41);
  });

  it.each([
    [18.4, false],
    [18.5, true],
    [22, true],
    [25, true],
    [25.1, false],
    [36.3, false],
  ])('counts a BMI of %s as healthy: %s', (bmi, isHealthy) => {
    expect(isHealthyBmi(bmi)).toBe(isHealthy);
  });
});

describe('readBodyLimits', () => {
  it('reads the API limits and falls back to the documented ones', () => {
    expect(readBodyLimits({ heightCm: { min: 120, max: 220 } }).heightCm).toEqual({
      min: 120,
      max: 220,
    });
    expect(readBodyLimits(undefined)).toEqual(LIMITS);
    expect(readBodyLimits('nonsense')).toEqual(LIMITS);
  });
});

describe('readBody', () => {
  it('gives the metric answer and BMI once everything is valid', () => {
    expect(readBody(METRIC, LIMITS, TODAY)).toEqual({
      errors: {},
      bmi: 36.3,
      value: { heightCm: 170, weightKg: 105, dateOfBirth: '1984-03-14', units: 'metric' },
    });
  });

  it('converts ft/in and lb before answering, keeping the units typed', () => {
    expect(readBody(IMPERIAL, LIMITS, TODAY).value).toEqual({
      heightCm: 170.2,
      weightKg: 104.8,
      dateOfBirth: '1984-03-14',
      units: 'imperial',
    });
  });

  it('accepts a decimal comma and blank inches', () => {
    expect(readBody({ ...METRIC, weight: '80,5' }, LIMITS, TODAY).value?.weightKg).toBe(80.5);
    expect(readBody({ ...IMPERIAL, heightIn: '' }, LIMITS, TODAY).value?.heightCm).toBe(152.4);
  });

  it('asks for anything missing', () => {
    const { errors, value, bmi } = readBody(
      { ...METRIC, heightCm: '', weight: ' ', dateOfBirth: '' },
      LIMITS,
      TODAY,
    );
    expect(errors).toEqual({
      height: 'Enter your height',
      weight: 'Enter your weight',
      dateOfBirth: 'Enter your date of birth',
    });
    expect(value).toBeUndefined();
    expect(bmi).toBeUndefined();
  });

  it('gives the ranges in the units on screen', () => {
    expect(readBody({ ...METRIC, heightCm: '90', weight: '400' }, LIMITS, TODAY).errors).toEqual({
      height: 'Enter a height between 100 and 250 cm',
      weight: 'Enter a weight between 30 and 350 kg',
    });
    expect(readBody({ ...IMPERIAL, heightFt: '9', weight: '20' }, LIMITS, TODAY).errors).toEqual({
      height: 'Enter a height between 3 ft 3 in and 8 ft 2 in',
      weight: 'Enter a weight between 67 and 771 lb',
    });
  });

  it('refuses 12 inches or more, and text', () => {
    expect(readBody({ ...IMPERIAL, heightIn: '12' }, LIMITS, TODAY).errors.height).toMatch(
      /^Enter a height between/,
    );
    expect(readBody({ ...METRIC, heightCm: 'tall' }, LIMITS, TODAY).errors.height).toBe(
      'Enter your height',
    );
  });

  it.each([
    ['2023-02-30', 'Enter a real date'],
    ['14/03/1984', 'Enter a real date'],
    ['2008-12-10', 'You need to be 18 or over'],
    ['1915-01-01', 'Check the year of your date of birth'],
  ])('refuses the date of birth %s', (dateOfBirth, message) => {
    expect(readBody({ ...METRIC, dateOfBirth }, LIMITS, TODAY).errors.dateOfBirth).toBe(message);
  });

  it('accepts someone turning 18 today', () => {
    expect(readBody({ ...METRIC, dateOfBirth: '2008-12-09' }, LIMITS, TODAY).value).toBeDefined();
  });

  it("doesn't answer before today's date is known", () => {
    const reading = readBody(METRIC, LIMITS, undefined);
    expect(reading.errors).toEqual({});
    expect(reading.bmi).toBe(36.3);
    expect(reading.value).toBeUndefined();
  });
});

describe('withUnits', () => {
  it('converts what was typed', () => {
    expect(withUnits(METRIC, 'imperial')).toMatchObject({
      units: 'imperial',
      heightFt: '5',
      heightIn: '7',
      weight: '231',
    });
    expect(withUnits(IMPERIAL, 'metric')).toMatchObject({
      units: 'metric',
      heightCm: '170',
      weight: '104.8',
    });
  });

  it('keeps blanks blank and leaves the same units alone', () => {
    const blank = { ...METRIC, heightCm: '', weight: '' };
    expect(withUnits(blank, 'imperial')).toMatchObject({ heightFt: '', heightIn: '', weight: '' });
    expect(withUnits({ ...IMPERIAL, heightIn: '14' }, 'metric').heightCm).toBe('');
    expect(withUnits(METRIC, 'metric')).toBe(METRIC);
  });
});

describe('bodyDraftFrom', () => {
  it('shows a saved answer in the units it was typed in', () => {
    expect(
      bodyDraftFrom({
        heightCm: 170.2,
        weightKg: 104.8,
        dateOfBirth: '1984-03-14',
        units: 'imperial',
      }),
    ).toMatchObject({ units: 'imperial', heightFt: '5', heightIn: '7', weight: '231' });
    expect(
      bodyDraftFrom({ heightCm: 170, weightKg: 105, dateOfBirth: '1984-03-14', units: 'metric' }),
    ).toMatchObject({ units: 'metric', heightCm: '170', weight: '105' });
  });

  it('starts empty, in ft and lb, with nothing saved', () => {
    expect(bodyDraftFrom(undefined)).toEqual({
      units: 'imperial',
      heightCm: '',
      heightFt: '',
      heightIn: '',
      weight: '',
      dateOfBirth: '',
    });
  });
});

describe('bodyFieldOf', () => {
  it('matches API field names to the fields on screen', () => {
    expect(bodyFieldOf('value.heightCm')).toBe('height');
    expect(bodyFieldOf('weightKg')).toBe('weight');
    expect(bodyFieldOf('value.dateOfBirth')).toBe('dateOfBirth');
    expect(bodyFieldOf('units')).toBeUndefined();
  });
});
