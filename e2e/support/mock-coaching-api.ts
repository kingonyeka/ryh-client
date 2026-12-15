import type { Page, Route } from '@playwright/test';

import { TEST_COHORTS, TEST_SCREENING_QUESTIONS } from '../../src/features/enrollment/test-data';
import { CORS_HEADERS } from './mock-identity-api';

// The 12-week program's sign-up for a signed-in member, layered over mockIdentityApi: anything
// not handled here falls back to it. Shapes follow references/api-reference.md → The 12-week
// program (the safety check's details were checked in ryh-api's coaching ScreeningService).

const PROGRAM_PRICE = 149_700;
const MONTHLY_PRICE = 54_900;
const MONTHLY_COUNT = 3;
const ANSWER_VALID_MS = 90 * 86_400_000;

/** Payments → GET /v1/products: the program (and the Fit Consultation it credits). */
const PRODUCTS = {
  currencies: ['USD'],
  products: [
    ['fit-consultation', 'consultation', 'Metabolic Reset Fit Consultation', 14_900],
    ['12-week-reset', 'program', '12-Week Metabolic Reset', PROGRAM_PRICE],
  ].map(([slug, kind, name, unitAmount]) => ({
    id: `id-${slug}`,
    slug,
    kind,
    refId: slug,
    name,
    description: '',
    active: true,
    creditFor: slug === 'fit-consultation' ? ['12-week-reset'] : [],
    prices: [
      {
        currency: 'USD',
        unitAmount,
        maxInstallments: slug === '12-week-reset' ? MONTHLY_COUNT : 1,
        installmentAmount: slug === '12-week-reset' ? MONTHLY_PRICE : null,
        plans: [{ installments: 1, amount: unitAmount, total: unitAmount }],
      },
    ],
  })),
};

/** Payments → GET /v1/checkout/quote for the program: in full, or 3 × $549. */
function programQuote(installments: number) {
  const isMonthly = installments === MONTHLY_COUNT;
  const total = isMonthly ? MONTHLY_PRICE * MONTHLY_COUNT : PROGRAM_PRICE;
  return {
    currency: 'USD',
    country: 'US',
    provider: 'fake',
    checkoutMode: 'redirect',
    items: [
      {
        productId: 'id-12-week-reset',
        slug: '12-week-reset',
        name: '12-Week Metabolic Reset',
        unitAmount: PROGRAM_PRICE,
      },
    ],
    installments,
    subtotal: total,
    credit: { available: 0, applied: 0 },
    total,
    dueToday: isMonthly ? MONTHLY_PRICE : PROGRAM_PRICE,
    schedule: isMonthly
      ? Array.from({ length: MONTHLY_COUNT }, (_, index) => ({
          number: index + 1,
          amount: MONTHLY_PRICE,
        }))
      : null,
  };
}

type ScreeningAnswer = {
  id: string;
  eligible: boolean;
  reasons: string[];
  answeredAt: string;
  validUntil: string | null;
};

/** Fakes the program's sign-up; the member hasn't answered the safety check yet. */
export async function mockCoachingApi(page: Page) {
  let latest: ScreeningAnswer | null = null;

  function json(route: Route, status: number, body: unknown) {
    return route.fulfill({
      status,
      headers: { ...CORS_HEADERS, 'content-type': 'application/json' },
      body: JSON.stringify(body),
    });
  }

  await page.route('**/v1/**', async (route) => {
    const request = route.request();
    if (request.method() === 'OPTIONS') return route.fallback();
    const url = new URL(request.url());
    const path = url.pathname.replace(/^\/v1/, '');

    switch (`${request.method()} ${path}`) {
      // The 12-week program → GET /v1/coaching/screening.
      case 'GET /coaching/screening':
        return json(route, 200, { questions: TEST_SCREENING_QUESTIONS, latest });
      // The 12-week program → POST /v1/coaching/screening → 201 (any "yes" isn't eligible).
      case 'POST /coaching/screening': {
        const answers = (request.postDataJSON() as { answers: Record<string, boolean> }).answers;
        const reasons = TEST_SCREENING_QUESTIONS.filter((q) => answers[q.key]).map((q) => q.key);
        const eligible = reasons.length === 0;
        const answeredAt = new Date();
        latest = {
          id: `scr-${answeredAt.getTime()}`,
          eligible,
          reasons,
          answeredAt: answeredAt.toISOString(),
          validUntil: eligible
            ? new Date(answeredAt.getTime() + ANSWER_VALID_MS).toISOString()
            : null,
        };
        return json(route, 201, {
          ...latest,
          next: eligible ? 'choose_cohort' : 'book_consultation',
        });
      }
      // The 12-week program → GET /v1/coaching/program.
      case 'GET /coaching/program':
        return json(route, 200, {
          program: { title: '12-Week Metabolic Reset', weeks: 12, maxPeople: 15 },
          nextCohort: null,
          nextSignupsOpenAt: null,
        });
      // The 12-week program → GET /v1/coaching/cohorts.
      case 'GET /coaching/cohorts':
        return json(route, 200, { cohorts: TEST_COHORTS });
      // The 12-week program → GET /v1/coaching/me.
      case 'GET /coaching/me':
        return json(route, 200, {
          enrolments: [],
          currentEnrolmentId: null,
          hold: null,
          onWaitlist: false,
        });
      case 'GET /products':
        return json(route, 200, PRODUCTS);
      case 'GET /checkout/quote':
        return json(route, 200, programQuote(Number(url.searchParams.get('installments') ?? 1)));
      default:
        return route.fallback();
    }
  });
}
