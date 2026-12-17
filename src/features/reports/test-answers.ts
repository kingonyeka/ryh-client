// Test-only answers for the reports pages, shared by the unit tests, the e2e mock and the
// screenshots. Shapes follow references/api-reference.md. No real patient data.
import type { LatestAssessment } from '@/features/assessment';
import { makeProfile } from '@/features/assessment/test-data';
import { TEST_PRODUCTS } from '@/features/checkout/test-data';

import { makeReport, makeReportSummary } from './test-data';

const DAY_MS = 24 * 60 * 60 * 1000;
export const FIRST_REPORT_ID = 'rep-first';
export const FOLLOW_UP_ID = 'rep-follow-up';

const ONLINE_SUMMARY = [
  { title: 'Goals & body', lines: ['Lose weight and keep it off', '170 cm · 105 kg · BMI 36.3'] },
  { title: 'History & health', lines: ['Tried 3 things before', 'High blood pressure'] },
  { title: 'Eating habits', lines: ['Eats late at night often'] },
];

/** Straight after the questions: 6 of 12 answered, most drivers still to be asked. */
export function makeLatestAssessment(submittedAt: string): LatestAssessment {
  return {
    assessment: {
      id: 'asm-1',
      reference: 'RYH-A-1BEE56',
      submittedAt,
      answers: [
        {
          questionKey: 'body',
          skipped: false,
          value: { heightCm: 170, weightKg: 105, dateOfBirth: '1984-03-14', units: 'metric' },
        },
      ],
    },
    profile: makeProfile({
      measurements: { heightCm: 170, weightKg: 105, bmi: 36.3, age: 42 },
      summary: ONLINE_SUMMARY,
    }),
  };
}

const driver = (key: string, label: string, score: number, level: string) => ({
  key,
  label,
  description: `What ${label.toLowerCase()} looks like for you.`,
  score,
  level,
});

/** After the call: every question answered, with Dr. Dieter's measurements. */
export function makeReviewedAssessment(submittedAt: string): LatestAssessment {
  const { assessment, profile } = makeLatestAssessment(submittedAt);
  return {
    assessment: {
      ...assessment,
      answers: [
        ...(assessment.answers ?? []),
        {
          questionKey: 'measurements',
          skipped: false,
          value: { waistCm: 108, goalWeightKg: 85, bloodPressure: '138/88' },
        },
      ],
    },
    profile: {
      ...profile,
      stage: 'complete',
      answered: 12,
      drivers: [
        driver('belly_waist', 'Belly & waist', 4.5, 'high'),
        driver('blood_sugar', 'Blood sugar', 3.5, 'notable'),
        driver('cravings', 'Cravings', 4, 'high'),
        driver('energy_crashes', 'Energy crashes', 3.5, 'notable'),
        driver('weight_history', 'Weight history', 2, 'mild'),
        driver('life_stage', 'Life stage', 1.5, 'low'),
      ],
      standsOut: {
        headline: 'Your weight is driven by belly & waist, cravings and blood sugar.',
        drivers: ['belly_waist', 'cravings', 'blood_sugar'],
      },
      readiness: { score: 4, label: 'Ready to change' },
      measurements: { ...profile.measurements, goalWeightKg: 85 },
      summary: [
        ...ONLINE_SUMMARY,
        { title: 'Lifestyle', lines: ['Low activity', 'About 6 hours of sleep'] },
        { title: 'Measurements', lines: ['Waist 108 cm', 'Blood pressure 138/88'] },
      ],
    },
  };
}

const NOT_IN_PROGRAM = { enrolments: [], currentEnrolmentId: null, hold: null, onWaitlist: false };

/** Took the assessment; no consultation yet. */
export function assessmentOnlyAnswers(now: Date): Record<string, unknown> {
  return {
    '/reports': { reports: [] },
    '/assessments/latest': makeLatestAssessment(new Date(now.getTime() - DAY_MS).toISOString()),
    '/products': { products: TEST_PRODUCTS },
    '/credits': { credits: [] },
    '/coaching/me': NOT_IN_PROGRAM,
    '/messages': {
      conversations: [],
      unread: 0,
      canMessage: true,
      replyHours: 'Mon–Fri, 9:00–17:00 CT',
    },
  };
}

/** The assessment, the consultation that went through it, then a follow-up 2 days ago. */
export function reportsAnswers(now: Date): Record<string, unknown> {
  const ago = (days: number) => new Date(now.getTime() - days * DAY_MS).toISOString();
  const first = {
    id: FIRST_REPORT_ID,
    bookingId: 'bk-1',
    visitDate: ago(40),
    publishedAt: ago(39),
  };
  const followUp = {
    id: FOLLOW_UP_ID,
    bookingId: 'bk-2',
    visitName: 'Follow-up consultation',
    visitDate: ago(3),
    publishedAt: ago(2),
  };
  return {
    ...assessmentOnlyAnswers(now),
    '/reports': { reports: [makeReportSummary(followUp), makeReportSummary(first)] },
    [`/reports/${FIRST_REPORT_ID}`]: makeReport(first),
    [`/reports/${FOLLOW_UP_ID}`]: makeReport(followUp),
    '/assessments/latest': makeReviewedAssessment(ago(44)),
    '/credits': {
      credits: [
        {
          id: 'cr-1',
          currency: 'USD',
          remaining: 14_900,
          appliesTo: [{ slug: '12-week-reset' }],
          expiresAt: new Date(now.getTime() + 50 * DAY_MS).toISOString(),
        },
      ],
    },
  };
}
