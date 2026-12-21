import { makeEnrolment } from '@/features/enrollment/test-data';

import { weekTaskRows } from './week-tasks';

const BEFORE_CLASS = new Date('2026-11-24T12:00:00.000Z');
const AFTER_CLASS = new Date('2026-11-26T12:00:00.000Z');

describe('weekTaskRows', () => {
  it('links every task of the week to where it is done (newest fixes)', () => {
    const rows = weekTaskRows(makeEnrolment(), BEFORE_CLASS);

    expect(rows.map(({ kind, href }) => [kind, href])).toEqual([
      ['lessons', '/learn/coaching'],
      ['live', '/learn/coaching/classes/ses-6'],
      ['assignment', '/learn/coaching/assignments/6'],
      ['quiz', '/learn/coaching/quizzes/6'],
    ]);
    expect(rows.some(({ isMissed }) => isMissed)).toBe(false);
  });

  it('sends a missed class to its replay', () => {
    const live = weekTaskRows(makeEnrolment(), AFTER_CLASS).find(({ kind }) => kind === 'live');

    expect(live).toMatchObject({ isMissed: true, href: '/learn/coaching/replays/ses-6' });
  });

  it("doesn't ask to watch a week with no lessons, and says 1 lesson", () => {
    const enrolment = makeEnrolment();
    const [week] = enrolment.weeks;
    const withLessons = (count: number) => ({
      ...enrolment,
      weeks: week ? [{ ...week, lessons: week.lessons.slice(0, count) }] : [],
    });

    expect(weekTaskRows(withLessons(0), BEFORE_CLASS).map(({ kind }) => kind)).not.toContain(
      'lessons',
    );
    expect(weekTaskRows(withLessons(1), BEFORE_CLASS)[0]?.detail).toBe('1 lesson');
  });
});
