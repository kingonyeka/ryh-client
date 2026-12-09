// Test-only API responses shaped like references/api-reference.md → Health assessment.
import type { Assessment, Profile, QuestionList, SavedAnswer } from './schemas';

export const TEST_QUESTIONS: QuestionList = {
  sections: [
    { key: 'goals_body', title: 'Goals & body' },
    { key: 'history_health', title: 'History & health' },
    { key: 'eating_habits', title: 'Eating habits' },
    // Asked on the call, so it has no online questions.
    { key: 'lifestyle', title: 'Lifestyle' },
  ],
  questions: [
    {
      key: 'main_goal',
      section: 'goals_body',
      position: 1,
      type: 'single',
      prompt: "What's your main goal?",
      help: 'Pick the one that matters most right now. You can add more later.',
      options: [
        {
          value: 'lose_weight',
          label: 'Lose weight and keep it off',
          description: 'A plan that lasts beyond the first month',
        },
        {
          value: 'health_markers',
          label: 'Improve my health markers',
          description: 'Blood pressure, blood sugar, cholesterol',
        },
        {
          value: 'more_energy',
          label: 'Have more energy',
          description: 'Feel lighter and less tired day to day',
        },
        {
          value: 'understand_metabolism',
          label: 'Understand my metabolism',
          description: 'Learn why past attempts stalled',
        },
      ],
      allowPreferNotToSay: false,
    },
    {
      key: 'body',
      section: 'goals_body',
      position: 2,
      type: 'body',
      prompt: 'How tall are you, and what do you weigh today?',
      help: 'A rough number is fine. This stays private.',
      options: null,
      allowPreferNotToSay: false,
      fields: {
        heightCm: { min: 100, max: 250 },
        weightKg: { min: 30, max: 350 },
        dateOfBirth: { format: 'YYYY-MM-DD', minAge: 18 },
        units: ['metric', 'imperial'],
      },
    },
    {
      key: 'high_blood_pressure',
      section: 'history_health',
      position: 4,
      type: 'condition',
      prompt: 'Do you have high blood pressure?',
      help: "Diagnosed by a clinician, or you've been told your readings are high.",
      options: [
        { value: 'yes', label: 'Yes' },
        { value: 'no', label: 'No' },
      ],
      allowPreferNotToSay: false,
      fields: {
        medication: {
          prompt: 'Do you take medication for it?',
          options: [
            { value: 'yes_prescribed', label: 'Yes, prescribed' },
            { value: 'no', label: 'No' },
            { value: 'not_sure', label: 'Not sure' },
          ],
        },
        medicationName: { prompt: 'Which one? (optional)', maxLength: 200 },
      },
    },
    {
      key: 'tried_before',
      section: 'history_health',
      position: 3,
      type: 'multi',
      prompt: 'What have you tried before?',
      help: 'Select all that apply. There are no wrong answers.',
      options: [
        { value: 'calorie_counting', label: 'Calorie counting' },
        { value: 'keto_low_carb', label: 'Keto or low-carb' },
        { value: 'intermittent_fasting', label: 'Intermittent fasting' },
        { value: 'nothing_yet', label: 'Nothing yet' },
      ],
      allowPreferNotToSay: false,
    },
    {
      key: 'late_eating',
      section: 'eating_habits',
      position: 5,
      type: 'scale',
      prompt: 'How often do you eat late at night?',
      help: 'Think of anything more than a small snack after 9 pm.',
      options: [
        { value: '1', label: 'Never', description: 'Almost never after 9 pm' },
        { value: '2', label: 'Rarely', description: 'About once a week' },
        { value: '3', label: 'Sometimes', description: 'About 2 nights a week' },
        { value: '4', label: 'Often', description: 'About 3–5 nights a week' },
        { value: '5', label: 'Most nights', description: '6 or 7 nights a week' },
      ],
      allowPreferNotToSay: false,
    },
    {
      key: 'emotional_eating',
      section: 'eating_habits',
      position: 6,
      type: 'single',
      prompt: 'Do you ever eat to cope with stress or emotions?',
      help: 'Lots of people do. Answer however feels right.',
      options: [
        { value: 'rarely_never', label: 'Rarely or never' },
        { value: 'sometimes', label: 'Sometimes' },
        { value: 'often', label: 'Often' },
        { value: 'most_days', label: 'Most days' },
      ],
      allowPreferNotToSay: true,
    },
  ],
  total: 6,
  estimatedSeconds: 120,
};

export const TEST_ASSESSMENT_ID = 'asm-1';

export function makeAssessment(overrides: Partial<Assessment> = {}): Assessment {
  return {
    id: TEST_ASSESSMENT_ID,
    status: 'draft',
    progress: { answered: 0, skipped: 0, total: 6, nextQuestion: 'main_goal' },
    answers: [],
    ...overrides,
  };
}

export function makeSavedAnswer(questionKey: string, value: unknown): SavedAnswer {
  return {
    questionKey,
    value,
    skipped: value === null,
    progress: { answered: 1, skipped: 0, total: 6, nextQuestion: 'body' },
  };
}

const SCALE = [
  { key: 'low', label: 'Low', min: 0, max: 7 },
  { key: 'mild', label: 'Mild', min: 8, max: 12 },
  { key: 'moderate', label: 'Moderate', min: 13, max: 20 },
  { key: 'high', label: 'High', min: 21, max: 32 },
] as const;

/** A preliminary profile (online answers only), as P2·10A shows it. */
export function makeProfile(overrides: Partial<Profile> = {}): Profile {
  return {
    stage: 'preliminary',
    answered: 6,
    total: 12,
    score: 14,
    maxScore: 32,
    level: {
      key: 'moderate',
      label: 'Moderate',
      title: 'Moderate metabolic-weight pattern',
      summary:
        'Several patterns often seen in metabolically driven weight gain are showing up together.',
      min: 13,
      max: 20,
    },
    scale: SCALE.map((band) => ({ ...band })),
    drivers: [
      { key: 'belly_waist', label: 'Belly & waist', description: '…', score: 4, level: 'high' },
      {
        key: 'energy_crashes',
        label: 'Energy crashes',
        description: '…',
        score: null,
        level: null,
      },
    ],
    primaryGoal: { key: 'lose_weight', label: 'Lose weight and keep it off' },
    readiness: null,
    banners: [],
    standsOut: {
      headline: 'Your weight is driven by belly fat, cravings and blood sugar.',
      drivers: ['belly_waist'],
    },
    recommendation: {
      primary: {
        slug: 'fit-consultation',
        kind: 'consultation',
        title: 'Metabolic Reset Fit Consultation',
        blurb: 'A 30-minute video call with Dr. Dieter.',
        reasons: ['Your moderate pattern (14 of 32) has 3 drivers working together.'],
      },
      alternatives: [
        {
          slug: 'strategy-consultation',
          kind: 'consultation',
          title: 'Weight & Metabolic Strategy Consultation',
          blurb: 'A 75-minute review.',
        },
        {
          slug: 'complete-course',
          kind: 'course',
          title: 'Complete Course',
          blurb: 'All 13 modules.',
        },
      ],
    },
    ...overrides,
  };
}
