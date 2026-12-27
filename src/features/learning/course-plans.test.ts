import type { Product } from '@/features/checkout';

import {
  coursePlans,
  laterPayments,
  listDates,
  monthlyDates,
  planLabel,
  thenLine,
  whatYouGet,
} from './course-plans';
import { makeCourseDetail } from './test-data';

function product(unitAmount: number, plans?: Product['prices'][number]['plans']): Product {
  return {
    id: 'id-gut',
    slug: 'gut-health-reset',
    kind: 'course',
    refId: 'gut-health-reset',
    name: 'Gut Health Reset',
    prices: [{ currency: 'USD', unitAmount, ...(plans ? { plans } : {}) }],
  };
}

describe('coursePlans', () => {
  it('offers pay in full and 3 monthly payments, the last one taking the rest (BC·02)', () => {
    const plans = coursePlans(
      product(44_900, [
        { installments: 1, amount: 44_900, total: 44_900 },
        { installments: 3, amount: 14_967, total: 44_900 },
      ]),
      'USD',
    );

    expect(plans).toEqual({
      currency: 'USD',
      full: { installments: 1, amount: 44_900, total: 44_900, later: [] },
      monthly: { installments: 3, amount: 14_967, total: 44_900, later: [14_967, 14_966] },
      isMonthlyTooLow: false,
    });
  });

  it('says why there are no monthly payments under $400 (BC·03)', () => {
    expect(coursePlans(product(27_900), 'USD')).toMatchObject({
      full: { amount: 27_900 },
      monthly: undefined,
      isMonthlyTooLow: true,
    });
    expect(coursePlans(product(49_900), 'USD')?.isMonthlyTooLow).toBe(false);
  });

  it('has nothing for a course that is not sold', () => {
    expect(coursePlans(undefined, 'USD')).toBeUndefined();
  });
});

describe('formatting', () => {
  it('labels plans and splits the payments', () => {
    expect(planLabel(1)).toBe('Pay in full');
    expect(planLabel(3)).toBe('3 monthly payments');
    expect(laterPayments({ installments: 1, amount: 100, total: 100 })).toEqual([]);
  });

  it('dates the payments a month apart, the 31st falling back', () => {
    const dates = monthlyDates(new Date(2027, 0, 31), 2);
    expect(dates.map((date) => date.toDateString())).toEqual([
      'Sun Feb 28 2027',
      'Wed Mar 31 2027',
    ]);
    expect(listDates([new Date(2027, 0, 21)])).toBe('21 Jan');
    expect(listDates([new Date(2027, 0, 21), new Date(2027, 1, 21)])).toBe('21 Jan and 21 Feb');
    expect(listDates([new Date(2027, 1, 21)], true)).toBe('21 Feb 2027');
  });

  it('says what comes after today (BC·02)', () => {
    const plan = { installments: 3, amount: 14_967, total: 44_900, later: [14_967, 14_966] };
    expect(thenLine(plan, 'USD', new Date(2026, 11, 21))).toBe(
      'Then $149.67 on 21 Jan and $149.66 on 21 Feb 2027. Total $449.',
    );
  });

  it('lists what a course comes with', () => {
    const course = makeCourseDetail();
    expect(whatYouGet(course)).toEqual([
      '48 lessons with transcripts',
      'Workbook (PDF)',
      'Lifetime access, on phone and computer',
      'Certificate signed by Dr. Dieter',
    ]);
    expect(
      whatYouGet({
        tier: 'free',
        includes: {
          ...course.includes,
          readingLessons: 0,
          hasTranscripts: false,
          workbook: false,
          certificate: false,
        },
      }),
    ).toEqual(['48 video lessons', 'Access on phone and computer']);
    expect(
      whatYouGet({ tier: 'premium', includes: { ...course.includes, videoLessons: 0 } })[0],
    ).toBe('48 reading lessons');
  });
});
