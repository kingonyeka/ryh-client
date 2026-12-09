import { conditionAnswerOf, conditionDraftFrom, readConditionFields } from './condition';

describe('conditionAnswerOf', () => {
  it('waits for yes or no', () => {
    expect(
      conditionAnswerOf({ answer: null, medication: null, medicationName: '' }),
    ).toBeUndefined();
  });

  it('sends a bare "no", dropping any follow-up', () => {
    expect(
      conditionAnswerOf({ answer: 'no', medication: 'yes_prescribed', medicationName: 'X' }),
    ).toEqual({ answer: 'no' });
  });

  it('sends the medication, and the trimmed name only when prescribed', () => {
    expect(conditionAnswerOf({ answer: 'yes', medication: null, medicationName: '' })).toEqual({
      answer: 'yes',
    });
    expect(
      conditionAnswerOf({
        answer: 'yes',
        medication: 'yes_prescribed',
        medicationName: '  Lisinopril ',
      }),
    ).toEqual({ answer: 'yes', medication: 'yes_prescribed', medicationName: 'Lisinopril' });
    expect(
      conditionAnswerOf({ answer: 'yes', medication: 'not_sure', medicationName: 'Lisinopril' }),
    ).toEqual({ answer: 'yes', medication: 'not_sure' });
    expect(
      conditionAnswerOf({ answer: 'yes', medication: 'yes_prescribed', medicationName: '   ' }),
    ).toEqual({ answer: 'yes', medication: 'yes_prescribed' });
  });
});

describe('conditionDraftFrom', () => {
  it('reads a saved answer, or starts empty', () => {
    expect(
      conditionDraftFrom({ answer: 'yes', medication: 'yes_prescribed', medicationName: 'X' }),
    ).toEqual({ answer: 'yes', medication: 'yes_prescribed', medicationName: 'X' });
    expect(conditionDraftFrom({ answer: 'no' })).toEqual({
      answer: 'no',
      medication: null,
      medicationName: '',
    });
    expect(conditionDraftFrom(null)).toEqual({
      answer: null,
      medication: null,
      medicationName: '',
    });
  });
});

describe('readConditionFields', () => {
  it('reads the follow-up from the API, with the documented fallback', () => {
    const custom = readConditionFields({
      medication: { prompt: 'Any tablets?', options: [{ value: 'yes_prescribed', label: 'Yes' }] },
      medicationName: { prompt: 'Name', maxLength: 50 },
    });
    expect(custom.medication.prompt).toBe('Any tablets?');
    expect(custom.medicationName.maxLength).toBe(50);

    const fallback = readConditionFields(undefined);
    expect(fallback.medication.options.map((o) => o.label)).toEqual([
      'Yes, prescribed',
      'No',
      'Not sure',
    ]);
    expect(fallback.medicationName).toEqual({ prompt: 'Which one? (optional)', maxLength: 200 });
  });
});
