import { answersToSend, canOpen, safetySteps } from './safety-steps';
import { TEST_SCREENING_QUESTIONS } from './test-data';

const ids = (steps: { id: string }[]) => steps.map(({ id }) => id);

describe('safetySteps', () => {
  it('asks sex, then the three questions', () => {
    expect(ids(safetySteps())).toEqual(['sex', 'age', 'eating-history', 'surgery']);
    expect(ids(safetySteps(TEST_SCREENING_QUESTIONS))).toEqual([
      'sex',
      'age',
      'eating-history',
      'surgery',
    ]);
  });

  it("follows the API's list, asking a question we don't know in its own words", () => {
    const [first] = TEST_SCREENING_QUESTIONS;
    const steps = safetySteps([
      ...(first ? [first] : []),
      { key: 'kidneyDisease', text: 'Do you have kidney disease?' },
    ]);
    expect(ids(steps)).toEqual(['sex', 'age', 'kidneyDisease']);
    expect(steps[2]?.title).toBe('Do you have kidney disease?');
  });
});

describe('canOpen', () => {
  it('needs every question before it answered', () => {
    const steps = safetySteps();
    expect(canOpen(steps, 0, undefined, {})).toBe(true);
    expect(canOpen(steps, 1, undefined, {})).toBe(false);
    expect(canOpen(steps, 1, 'male', {})).toBe(true);
    expect(canOpen(steps, 2, 'male', {})).toBe(false);
    expect(canOpen(steps, 2, 'male', { under18: false })).toBe(true);
    expect(canOpen(steps, -1, 'male', {})).toBe(false);
  });
});

describe('answersToSend', () => {
  it('answers every API question, and nothing else', () => {
    const answers = { pregnantOrBreastfeeding: true, under18: false, recentSurgery: true };
    const expected = { under18: false, eatingDisorder: false, recentSurgery: true };
    expect(answersToSend(answers)).toEqual(expected);
    expect(answersToSend(answers, TEST_SCREENING_QUESTIONS)).toEqual(expected);
  });
});
