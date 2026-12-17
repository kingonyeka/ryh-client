import { answersToSend, canOpen, safetySteps } from './safety-steps';
import { TEST_SCREENING_QUESTIONS } from './test-data';

const ids = (steps: { id: string }[]) => steps.map(({ id }) => id);

describe('safetySteps', () => {
  it('asks women about pregnancy, and men not', () => {
    expect(ids(safetySteps('female'))).toEqual([
      'sex',
      'pregnancy',
      'age',
      'eating-history',
      'surgery',
    ]);
    expect(ids(safetySteps('male'))).toEqual(['sex', 'age', 'eating-history', 'surgery']);
  });

  it("follows the API's list, asking a question we don't know in its own words", () => {
    const [first] = TEST_SCREENING_QUESTIONS;
    const steps = safetySteps('male', [
      ...(first ? [first] : []),
      { key: 'kidneyDisease', text: 'Do you have kidney disease?' },
    ]);
    expect(ids(steps)).toEqual(['sex', 'kidneyDisease']);
    expect(steps[1]?.title).toBe('Do you have kidney disease?');
  });
});

describe('canOpen', () => {
  it('needs every question before it answered', () => {
    const steps = safetySteps('male');
    expect(canOpen(steps, 0, undefined, {})).toBe(true);
    expect(canOpen(steps, 1, undefined, {})).toBe(false);
    expect(canOpen(steps, 1, 'male', {})).toBe(true);
    expect(canOpen(steps, 2, 'male', {})).toBe(false);
    expect(canOpen(steps, 2, 'male', { under18: false })).toBe(true);
    expect(canOpen(steps, -1, 'male', {})).toBe(false);
  });
});

describe('answersToSend', () => {
  it('answers every API question, with pregnancy "no" for men', () => {
    const answers = { pregnantOrBreastfeeding: true, under18: false, recentSurgery: true };
    const others = { under18: false, eatingDisorder: false, recentSurgery: true };
    // "Yes" to pregnancy, then changed to male.
    expect(answersToSend('male', answers)).toEqual({ pregnantOrBreastfeeding: false, ...others });
    expect(answersToSend('female', answers, TEST_SCREENING_QUESTIONS)).toEqual({
      pregnantOrBreastfeeding: true,
      ...others,
    });
  });
});
