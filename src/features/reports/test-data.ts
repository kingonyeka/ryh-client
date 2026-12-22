// Test-only reports shaped like GET /v1/reports and /v1/reports/:id (references/api-reference.md).
// No real patient data.
import type { Report, ReportSummary } from './schemas';

export function makeReportSummary(overrides: Partial<ReportSummary> = {}): ReportSummary {
  return {
    id: 'rep-1',
    bookingId: 'bk-past',
    visitName: 'Metabolic Reset Fit Consultation',
    clinician: 'Dr. Dieter',
    visitDate: '2026-11-12T15:30:00.000Z',
    publishedAt: '2026-11-13T15:00:00.000Z',
    summary: 'Thanks for a great call, Jane. Small, steady changes first.',
    ...overrides,
  };
}

export function makeReport(overrides: Partial<Report> = {}): Report {
  const { summary, ...base } = makeReportSummary();
  return {
    ...base,
    content: {
      summary,
      whatWeFound: [{ title: 'Energy dips after lunch', detail: 'About four days a week.' }],
      plan: [
        {
          id: '0',
          area: 'nutrition',
          title: 'Move your largest meal to midday',
          detail: 'Eat dinner lighter and before 7 PM, five days a week.',
          suggestedWeeks: 2,
          inPlan: {
            planItemId: 'plan-meal',
            days: [1, 2, 3, 4, 5],
            everyDay: false,
            remindAt: '12:00',
            timeZone: 'America/New_York',
            startsOn: '2026-11-14',
            until: '2026-11-28',
          },
        },
        {
          id: '1',
          area: 'activity',
          title: 'Add two short strength sessions',
          detail: '20 minutes, bodyweight, Tuesday and Friday.',
          suggestedWeeks: 2,
          inPlan: null,
        },
        {
          id: '2',
          area: 'sleep',
          title: 'Lights out by 10:30 PM',
          detail: '',
          suggestedWeeks: 2,
          inPlan: null,
        },
      ],
      nextSteps: ['Start on Monday.', 'Write down how you feel after lunch.'],
      recommendation: { offerSlug: '12-week-reset', reason: 'We agreed the Reset fits you.' },
      followUp: 'Check in after 4 weeks.',
    },
    recommendations: [
      {
        kind: 'program',
        title: '12-Week Metabolic Reset',
        detail: 'We agreed the Reset fits you.',
      },
      { kind: 'follow_up', title: 'Follow-up consultation', detail: 'In 4 weeks' },
    ],
    ...overrides,
  };
}
