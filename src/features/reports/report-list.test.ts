import { makeLatestAssessment } from './test-answers';
import { makeReportSummary } from './test-data';
import {
  ALL_DATES,
  assessmentBehind,
  filterItems,
  firstReportAfter,
  groupByMonth,
  reportItems,
} from './report-list';

const NOW = new Date('2026-12-17T12:00:00Z');
const FOLLOW_UP = makeReportSummary({
  id: 'b',
  visitName: 'Follow-up consultation',
  visitDate: '2026-12-10T15:00:00Z',
  publishedAt: '2026-12-11T15:00:00Z',
  summary: 'Your sleep is better.',
});
const FIRST = makeReportSummary({
  id: 'a',
  visitDate: '2026-11-26T15:00:00Z',
  publishedAt: '2026-11-27T15:00:00Z',
});
const LATEST = makeLatestAssessment('2026-11-22T12:00:00Z');

const items = () => reportItems([FOLLOW_UP, FIRST], LATEST, NOW);
const found = (search: string, dates: string = ALL_DATES) =>
  filterItems(items(), { search, dates, now: NOW }).map((item) => item.id);

describe('reportItems', () => {
  it('lists the reports and the assessment, newest first, and marks a week-old report new', () => {
    expect(items().map(({ id, isNew, href }) => [id, isNew, href])).toEqual([
      ['b', true, '/reports/b'],
      ['a', false, '/reports/a'],
      ['assessment', false, '/reports/assessment'],
    ]);
    expect(items()[0]?.detail).toBe('Thu 10 Dec · Video call · signed Fri 11 Dec');
  });

  it('has no assessment row before they send one', () => {
    const draft = { ...LATEST, assessment: { id: 'asm-1' } };

    expect(reportItems([FIRST], draft, NOW)).toHaveLength(1);
    expect(reportItems([FIRST], null, NOW)).toHaveLength(1);
  });
});

describe('filterItems', () => {
  it('finds every word, in the title, the summary or the date', () => {
    expect(found('SLEEP')).toEqual(['b']);
    expect(found('november report')).toEqual(['a']);
    expect(found('moderate')).toEqual(['assessment']);
    expect(found('sleep november')).toEqual([]);
  });

  it('keeps to the chosen dates', () => {
    expect(found('', '30')).toEqual(['b', 'a', 'assessment']);
    expect(
      filterItems(items(), { search: '', dates: '30', now: new Date('2027-01-05') }),
    ).toHaveLength(1);
  });
});

describe('groupByMonth', () => {
  it('groups them by month and knows this one', () => {
    expect(
      groupByMonth(items(), NOW).map(({ month, isThisMonth, items: rows }) => [
        month,
        isThisMonth,
        rows.length,
      ]),
    ).toEqual([
      ['December 2026', true, 1],
      ['November 2026', false, 2],
    ]);
  });
});

describe('the assessment behind a report', () => {
  const reports = [FOLLOW_UP, FIRST];

  it('belongs to the first visit after it', () => {
    expect(firstReportAfter(LATEST, reports)?.id).toBe('a');
    expect(assessmentBehind(FIRST, reports, LATEST)).toBe(LATEST);
    expect(assessmentBehind(FOLLOW_UP, reports, LATEST)).toBeUndefined();
  });

  it('is never one taken after the visit', () => {
    const retaken = makeLatestAssessment('2026-12-15T12:00:00Z');

    expect(assessmentBehind(FIRST, reports, retaken)).toBeUndefined();
    expect(firstReportAfter({ ...LATEST, assessment: { id: 'asm-1' } }, reports)).toBeUndefined();
    expect(assessmentBehind(FIRST, reports, null)).toBeUndefined();
  });
});
