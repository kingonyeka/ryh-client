import type { LatestAssessment } from '@/features/assessment';
import { daysUntil, formatDate, formatDay, formatMonth } from '@/lib/dates';

import { ASSESSMENT_REPORT_HREF, reportHref } from './links';
import type { ReportSummary } from './schemas';

/** How long a published report is marked "New" (the API doesn't say what has been read). */
const NEW_FOR_DAYS = 7;
const DAY_MS = 24 * 60 * 60 * 1000;

export const DATE_FILTERS = [
  { value: 'all', label: 'All dates' },
  { value: '30', label: 'Last 30 days' },
  { value: '90', label: 'Last 90 days' },
  { value: '365', label: 'Last 12 months' },
] as const;

export const ALL_DATES = DATE_FILTERS[0].value;

export type ReportItem = {
  id: string;
  kind: 'consultation' | 'assessment';
  title: string;
  detail: string;
  /** What it's filed under: the visit, or the day the answers were sent. */
  date: string;
  chips: { label: string; tone: 'success' | 'info' | 'neutral' }[];
  isNew: boolean;
  href: string;
  /** Lower-case words the search looks in. */
  words: string;
};

function consultationItem(report: ReportSummary, now: Date): ReportItem {
  const { id, visitName, visitDate, publishedAt, clinician, summary } = report;
  const title = `${visitName} report`;
  return {
    id,
    kind: 'consultation',
    title,
    detail: `${formatDay(visitDate)} · Video call · signed ${formatDay(publishedAt)}`,
    date: visitDate,
    chips: [{ label: `Approved by ${clinician}`, tone: 'success' }],
    isNew: daysUntil(publishedAt, now) > -NEW_FOR_DAYS,
    href: reportHref(id),
    words: [title, summary, clinician, formatDate(visitDate), formatMonth(visitDate)]
      .join(' ')
      .toLowerCase(),
  };
}

function assessmentItem({ assessment, profile }: LatestAssessment): ReportItem | undefined {
  const date = assessment.submittedAt;
  if (!date) return undefined;
  const title = 'Health assessment summary';
  const pattern = `${profile.level.label} pattern · ${profile.score} of ${profile.maxScore}`;
  return {
    id: 'assessment',
    kind: 'assessment',
    title,
    detail: `${formatDay(date)} · Your answers`,
    date,
    chips: [
      { label: 'Your answers', tone: 'info' },
      { label: pattern, tone: 'neutral' },
    ],
    isNew: false,
    href: ASSESSMENT_REPORT_HREF,
    words: [title, pattern, formatDate(date), formatMonth(date)].join(' ').toLowerCase(),
  };
}

/** RP·01: the reports and the latest assessment, newest first. */
export function reportItems(
  reports: readonly ReportSummary[],
  latest: LatestAssessment | null | undefined,
  now: Date,
) {
  const assessment = latest && assessmentItem(latest);
  return [
    ...reports.map((report) => consultationItem(report, now)),
    ...(assessment ? [assessment] : []),
  ].sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
}

/** Those with every word of the search, from the chosen dates. */
export function filterItems(
  items: readonly ReportItem[],
  { search, dates, now }: { search: string; dates: string; now: Date },
) {
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  const from = dates === ALL_DATES ? -Infinity : now.getTime() - Number(dates) * DAY_MS;
  return items.filter(
    (item) => Date.parse(item.date) >= from && words.every((word) => item.words.includes(word)),
  );
}

export type MonthGroup = { month: string; isThisMonth: boolean; items: ReportItem[] };

export function groupByMonth(items: readonly ReportItem[], now: Date) {
  const thisMonth = formatMonth(now.toISOString());
  const groups: MonthGroup[] = [];
  for (const item of items) {
    const month = formatMonth(item.date);
    const last = groups.at(-1);
    if (last?.month === month) last.items.push(item);
    else groups.push({ month, isThisMonth: month === thisMonth, items: [item] });
  }
  return groups;
}

/**
 * The assessment a consultation went through: the latest one, for the first visit after it. The
 * API doesn't say which a report used, so dates decide; follow-ups and older reports get none.
 */
export function assessmentBehind(
  report: Pick<ReportSummary, 'id' | 'visitDate'>,
  reports: readonly ReportSummary[],
  latest: LatestAssessment | null | undefined,
) {
  const first = latest && firstReportAfter(latest, reports);
  return latest && first?.id === report.id ? latest : undefined;
}

/** The first report since an assessment: undefined until Dr. Dieter has been through it. */
export function firstReportAfter(latest: LatestAssessment, reports: readonly ReportSummary[]) {
  const { submittedAt } = latest.assessment;
  if (!submittedAt) return undefined;
  return reports
    .filter((report) => Date.parse(report.visitDate) >= Date.parse(submittedAt))
    .sort((a, b) => Date.parse(a.visitDate) - Date.parse(b.visitDate))[0];
}
