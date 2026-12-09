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
