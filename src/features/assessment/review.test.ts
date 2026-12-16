import { buildReview, formatDateOfBirth } from './review';
import type { AssessmentAnswer } from './schemas';
import { TEST_QUESTIONS, makeAssessment } from './test-data';

const ALL_ANSWERS: AssessmentAnswer[] = [
  { questionKey: 'main_goal', value: 'lose_weight', skipped: false },
  {
    questionKey: 'body',
    value: { heightCm: 170, weightKg: 105, dateOfBirth: '1984-03-14', units: 'metric' },
    skipped: false,
  },
  {
    questionKey: 'tried_before',
    value: ['calorie_counting', 'keto_low_carb', 'intermittent_fasting'],
    skipped: false,
  },
  {
    questionKey: 'high_blood_pressure',
    value: { answer: 'yes', medication: 'yes_prescribed', medicationName: 'Lisinopril' },
    skipped: false,
  },
  { questionKey: 'late_eating', value: 4, skipped: false },
  { questionKey: 'emotional_eating', value: 'sometimes', skipped: false },
];

function review(answers: AssessmentAnswer[], derived?: { bmi?: number }) {
  return buildReview(TEST_QUESTIONS, makeAssessment({ answers, derived }));
}

function withAnswer(questionKey: string, value: unknown, skipped = false) {
  return [
    ...ALL_ANSWERS.filter((a) => a.questionKey !== questionKey),
    { questionKey, value, skipped },
  ];
}

describe('buildReview', () => {
  it('groups the online questions by section, as P2·09 shows them', () => {
    const sections = review(ALL_ANSWERS, { bmi: 36.3 });

    expect(sections.map((s) => `${s.number} · ${s.title}`)).toEqual([
      '1 · Goals & body',
      '2 · History & health',
      '3 · Eating habits',
    ]);
    expect(sections.map((s) => s.summary)).toEqual([
      'Lose weight and keep it off · BMI 36.3',
      '3 past attempts · high blood pressure · on medication',
      'Late-night eating often · emotional eating sometimes',
    ]);
    expect(sections.every((s) => s.isComplete)).toBe(true);
    expect(sections[0]?.answeredCount).toBe(2);
  });

  it('writes out each answer with an Edit link back to its question', () => {
    const [goals, history, eating] = review(ALL_ANSWERS, { bmi: 36.3 });

    expect(goals?.rows).toEqual([
      expect.objectContaining({ label: 'Main goal', value: 'Lose weight and keep it off' }),
      expect.objectContaining({
        label: 'Height · weight',
        value: '170 cm · 105 kg',
        chip: 'BMI 36.3',
      }),
      expect.objectContaining({
        label: 'Date of birth',
        value: '14 Mar 1984',
        editHref: '/assessment/body?return=review',
      }),
    ]);
    expect(history?.rows.map((r) => r.value)).toEqual([
      'Calorie counting, Keto or low-carb, Intermittent fasting',
      'High blood pressure · on medication (Lisinopril)',
    ]);
    expect(eating?.rows.map((r) => r.value)).toEqual(['Often', 'Sometimes']);
    expect(history?.editHref).toBe('/assessment/tried-before?return=review');
  });

  it('shows height and weight in the units they were typed in, and works out a missing BMI', () => {
    const [goals] = review(
      withAnswer('body', {
        heightCm: 170.2,
        weightKg: 104.8,
        dateOfBirth: '1984-03-14',
        units: 'imperial',
      }),
    );

    expect(goals?.rows[1]).toMatchObject({
      value: '5 ft 7 in · 231 lb',
      chip: 'BMI 36.2',
      isChipHealthy: false,
    });
  });

  it('marks a BMI from 18.5 to 25 as healthy', () => {
    const [goals] = review(
      withAnswer('body', {
        heightCm: 170.2,
        weightKg: 68,
        dateOfBirth: '1984-03-14',
        units: 'metric',
      }),
    );

    expect(goals?.rows[1]).toMatchObject({ chip: 'BMI 23.5', isChipHealthy: true });
  });

  it.each([
    [{ answer: 'no' }, 'No high blood pressure', 'no high blood pressure'],
    [
      { answer: 'yes', medication: 'no' },
      'High blood pressure · no medication',
      'high blood pressure · no medication',
    ],
    [
      { answer: 'yes', medication: 'not_sure' },
      'High blood pressure · not sure about medication',
      'high blood pressure · not sure about medication',
    ],
    [{ answer: 'yes' }, 'High blood pressure', 'high blood pressure'],
  ])('writes blood pressure %j', (value, row, summary) => {
    const [, history] = review(withAnswer('high_blood_pressure', value));

    expect(history?.rows[1]?.value).toBe(row);
    expect(history?.summary).toBe(`3 past attempts · ${summary}`);
  });

  it('counts one attempt, or none', () => {
    expect(review(withAnswer('tried_before', ['supplements']))[1]?.summary).toMatch(
      /^1 past attempt ·/,
    );
    expect(review(withAnswer('tried_before', ['nothing_yet']))[1]?.summary).toMatch(
      /^Nothing tried yet ·/,
    );
  });

  it('marks skipped, private and missing answers, and the section as incomplete', () => {
    const answers = [
      ...ALL_ANSWERS.filter(
        (a) => !['late_eating', 'emotional_eating', 'tried_before'].includes(a.questionKey),
      ),
      { questionKey: 'tried_before', value: null, skipped: true },
      { questionKey: 'emotional_eating', value: null, skipped: true },
    ];
    const [, history, eating] = review(answers);

    expect(history?.rows[0]).toMatchObject({ value: 'Skipped', status: 'skipped' });
    expect(history?.isComplete).toBe(false);
    expect(history?.answeredCount).toBe(1);
    expect(eating?.rows).toEqual([
      expect.objectContaining({ value: 'Not answered', status: 'unanswered' }),
      expect.objectContaining({ value: 'Prefer not to say', status: 'skipped' }),
    ]);
    expect(eating?.summary).toBe(
      'Late-night eating not answered · emotional eating prefer not to say',
    );
  });

  it('treats an answer it cannot read as not answered', () => {
    const [goals] = review(withAnswer('body', { heightCm: 'tall' }));

    expect(goals?.rows[1]).toMatchObject({ label: 'Height · weight', status: 'unanswered' });
  });
});

describe('formatDateOfBirth', () => {
  it('reads the calendar date, whatever the time zone', () => {
    expect(formatDateOfBirth('1984-03-14')).toBe('14 Mar 1984');
    expect(formatDateOfBirth('not a date')).toBe('not a date');
  });
});
