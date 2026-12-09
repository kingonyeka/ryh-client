// Test-only API responses shaped like references/api-reference.md → Health assessment.
import type { Assessment, QuestionList, SavedAnswer } from './schemas';

export const TEST_QUESTIONS: QuestionList = {
  sections: [
    { key: 'goals_body', title: 'Goals & body' },
    { key: 'history_health', title: 'History & health' },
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
