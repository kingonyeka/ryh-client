import { alternativeCopy, primaryCopy } from './offers';

describe('primaryCopy', () => {
  it.each([
    [
      'fit-consultation',
      'Start with a 30-minute Fit Consultation',
      'Choose a time',
      '/book/time?type=fit&from=profile',
    ],
    [
      'strategy-consultation',
      'Start with a 75-minute Strategy Consultation',
      'Choose a time',
      '/book/time?type=strategy&from=profile',
    ],
    ['complete-course', 'Start with the Complete Course', 'Start the course', '/courses'],
  ])('reads %s as drawn', (slug, heading, label, href) => {
    expect(primaryCopy(slug, 'Title', 'consultation')).toMatchObject({
      heading,
      cta: { label, href },
    });
  });

  it('falls back for anything else', () => {
    expect(primaryCopy('12-week-reset', '12-Week Metabolic Reset', 'program')).toEqual({
      heading: 'Start with the 12-Week Metabolic Reset',
      chips: [],
      cta: { label: 'Enroll in the Reset', href: '/enroll/cohort?from=%2Fassessment%2Fprofile' },
    });
    expect(primaryCopy('new-thing', 'New Thing', 'video').cta.href).toBe('/courses');
  });
});

describe('alternativeCopy', () => {
  const fallback = { kind: 'consultation', blurb: 'A blurb.' };

  it('words the Fit Consultation for what it sits beside', () => {
    expect(alternativeCopy('fit-consultation', 'strategy-consultation', fallback).eyebrow).toBe(
      'Shorter consultation',
    );
    expect(alternativeCopy('fit-consultation', 'complete-course', fallback).eyebrow).toBe(
      'Talk it through',
    );
  });

  it('offers the Masterclass under the course', () => {
    expect(alternativeCopy('complete-course', 'fit-consultation', fallback).showsMasterclass).toBe(
      true,
    );
    expect(alternativeCopy('metabolism-masterclass', 'complete-course', fallback).cta.label).toBe(
      'Watch the Masterclass',
    );
  });

  it('falls back to the API blurb for anything else', () => {
    expect(alternativeCopy('fit-consultation', 'fit-consultation', fallback)).toMatchObject({
      icon: 'consultation',
      description: 'A blurb.',
      bestIf: '',
    });
    expect(
      alternativeCopy('new-thing', 'fit-consultation', { kind: 'video', blurb: 'B' }),
    ).toMatchObject({
      icon: 'course',
      cta: { href: '/courses' },
    });
  });
});
