import { ApiError } from '@/lib/api-client';

import { getAssessmentErrorKind } from './assessment-errors';
import { toggleOption } from './multi-choice';
import {
  builtQuestionFromSlug,
  isSkippable,
  nextHref,
  previousHref,
  startHref,
  timeLeftLabel,
} from './questions';

describe('question navigation', () => {
  it('finds built questions by slug only', () => {
    expect(builtQuestionFromSlug('main-goal')).toBe('main_goal');
    expect(builtQuestionFromSlug('tried-before')).toBe('tried_before');
    expect(builtQuestionFromSlug('body')).toBeUndefined();
    expect(builtQuestionFromSlug('nope')).toBeUndefined();
  });

  it('goes back and forward in API order', () => {
    expect(previousHref('main_goal')).toBe('/assessment');
    expect(previousHref('tried_before')).toBe('/assessment/body');
    expect(nextHref('main_goal')).toBe('/assessment/body');
    expect(nextHref('tried_before')).toBe('/assessment/blood-pressure');
    expect(nextHref('emotional_eating')).toBe('/assessment/done');
  });

  it('starts at the next question, or the first', () => {
    expect(startHref('tried_before')).toBe('/assessment/tried-before');
    expect(startHref(null)).toBe('/assessment/main-goal');
    expect(startHref('unknown')).toBe('/assessment/main-goal');
  });

  it('offers Skip on tried before only so far', () => {
    expect(isSkippable('tried_before')).toBe(true);
    expect(isSkippable('main_goal')).toBe(false);
  });
});

describe('timeLeftLabel', () => {
  it.each([
    [1, 'Under 2 min left'],
    [2, 'Under 2 min left'],
    [3, 'About 80 sec left'],
    [5, 'About 40 sec left'],
    [6, 'About 20 sec left'],
  ])('question %i of 6 reads "%s"', (position, label) => {
    expect(timeLeftLabel(position, 6, 120)).toBe(label);
  });

  it('never reads zero', () => {
    expect(timeLeftLabel(6, 6, 6)).toBe('About 5 sec left');
  });
});

describe('toggleOption', () => {
  const options = ['a', 'b', 'nothing_yet'].map((value) => ({ value, label: value }));

  it('adds and removes in option order', () => {
    expect(toggleOption(options, ['b'], 'a', true)).toEqual(['a', 'b']);
    expect(toggleOption(options, ['a', 'b'], 'a', false)).toEqual(['b']);
  });

  it('keeps "Nothing yet" on its own', () => {
    expect(toggleOption(options, ['a', 'b'], 'nothing_yet', true)).toEqual(['nothing_yet']);
    expect(toggleOption(options, ['nothing_yet'], 'a', true)).toEqual(['a']);
  });
});

describe('getAssessmentErrorKind', () => {
  it.each([
    ['assessment_not_found', 404, 'expired'],
    ['assessment_completed', 409, 'locked'],
    ['validation_failed', 400, 'invalid'],
    ['server_error', 500, 'other'],
  ])('maps %s', (code, status, kind) => {
    expect(getAssessmentErrorKind(new ApiError(status, { code }))).toBe(kind);
  });

  it('treats network failures as other', () => {
    expect(getAssessmentErrorKind(new TypeError('Failed to fetch'))).toBe('other');
  });
});
