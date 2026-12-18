import { TEST_PRODUCTS } from '@/features/checkout/test-data';
import { api } from '@/lib/api-client';

import { getConsultationTypes } from './api';
import { buildOptions, continueHref, formatCohortDate, isOptionKey } from './options';
import { TEST_PROGRAM, TEST_TYPES } from './test-data';

jest.mock('@/lib/api-client', () => ({ api: jest.fn() }));

const ALL = { types: TEST_TYPES, products: TEST_PRODUCTS, program: TEST_PROGRAM, currency: 'USD' };

describe('buildOptions', () => {
  it('lists the five ways to start, in order, from the API', () => {
    const options = buildOptions(ALL);

    expect(options.map((o) => [o.key, o.group, o.title])).toEqual([
      ['fit', 'consultations', 'Metabolic Reset Fit Consultation'],
      ['strategy', 'consultations', 'Weight & Metabolic Strategy Consultation'],
      ['reset', 'program', '12-Week Metabolic Reset'],
      ['course', 'courses', 'Complete Course'],
      ['masterclass', 'courses', 'Metabolism Masterclass'],
    ]);
  });

  it('prices the fit consultation and its 90-day Reset credit', () => {
    const fit = buildOptions(ALL)[0];

    expect(fit).toMatchObject({
      badge: 'Most booked',
      chips: ['30 min', 'Video call'],
      creditLine: 'Credited to the Reset if you enroll within 90 days',
      price: { amount: '$149', note: 'One-time' },
    });
    expect(fit?.selection.lines).toEqual([
      { label: 'Price', value: '$149' },
      { label: 'If you join the program', value: '$149 off' },
    ]);
    expect(fit?.selection.summary).toBe(
      '30-min video call with Dr. Dieter to check the 12-week program is right for you.',
    );
  });

  it('includes a written plan with the strategy consultation', () => {
    const strategy = buildOptions(ALL)[1];

    expect(strategy?.selection.summary).toBe(
      '75-min video call with Dr. Dieter, plus a written personal plan',
    );
    expect(strategy?.selection.lines).toEqual([
      { label: 'Price', value: '$397' },
      { label: 'Written plan', value: 'Included' },
    ]);
  });

  it('only promises a credit the API gives', () => {
    const [, strategy, , course] = buildOptions(ALL);

    expect(strategy?.creditLine).toBeUndefined();
    expect(course?.description).not.toMatch(/Free if you later join/);
    expect(course?.selection.footnote).toBeUndefined();

    const withCourseCredit = TEST_PRODUCTS.map((p) =>
      p.slug === 'complete-course' ? { ...p, creditFor: ['12-week-reset'] } : p,
    );
    const credited = buildOptions({ ...ALL, products: withCourseCredit })[3];
    expect(credited?.description).toMatch(/Free if you later join the Reset\.$/);
    expect(credited?.selection.footnote).toBe('Credited in full if you join the Reset later');
  });

  it('gives the program its places, start date and payment plans', () => {
    const resetOption = buildOptions(ALL)[2];

    expect(resetOption).toMatchObject({
      badge: '4 places left',
      price: { amount: '$1,497', note: 'or 3 × $549' },
    });
    expect(resetOption?.description).toMatch(/Next cohort starts Mon, Jan 11\.$/);
    expect(resetOption?.selection.lines).toEqual([
      { label: 'Pay in full', value: '$1,497' },
      { label: 'Or 3 monthly payments', value: '$549' },
    ]);
  });

  it('shows naira to people who pay in naira, and dollars for a product sold only in dollars', () => {
    const [fit, , resetOption] = buildOptions({ ...ALL, currency: 'NGN' });

    expect(fit?.price?.amount).toBe('₦75,000');
    expect(fit?.selection.lines).toContainEqual({
      label: 'If you join the program',
      value: '₦75,000 off',
    });
    expect(resetOption?.price).toEqual({ amount: '₦750,000', note: 'or 3 × ₦275,000' });

    const dollarsOnly = TEST_PRODUCTS.map((product) => ({
      ...product,
      prices: product.prices.filter((price) => price.currency === 'USD'),
    }));
    const [inDollars] = buildOptions({ ...ALL, products: dollarsOnly, currency: 'NGN' });
    expect(inDollars?.price?.amount).toBe('$149');
  });

  it('leaves out what has not loaded, and the cohort when none is open', () => {
    expect(buildOptions({ products: TEST_PRODUCTS, currency: 'USD' }).map((o) => o.key)).toEqual([
      'reset',
      'course',
      'masterclass',
    ]);
    expect(buildOptions({ types: TEST_TYPES, currency: 'USD' }).map((o) => o.key)).toEqual([
      'fit',
      'strategy',
    ]);

    const noCohort = buildOptions({ ...ALL, program: { ...TEST_PROGRAM, nextCohort: null } })[2];
    expect(noCohort?.badge).toBeUndefined();
    expect(noCohort?.description).not.toMatch(/Next cohort/);
  });
});

describe('continueHref', () => {
  it('sends each option to its next step, the program through its safety check when signed out', () => {
    expect(continueHref('fit', false)).toBe('/book/time?type=fit');
    expect(continueHref('strategy', true)).toBe('/book/time?type=strategy');
    expect(continueHref('reset', true)).toBe('/enroll/cohort');
    expect(continueHref('reset', false)).toBe('/enroll/check');
    expect(continueHref('course', false)).toBe('/courses');
    expect(continueHref('masterclass', true)).toBe('/courses');
  });
});

describe('helpers', () => {
  it('formats a cohort date and recognises options', () => {
    expect(formatCohortDate('2027-01-11')).toBe('Mon, Jan 11');
    expect(isOptionKey('reset')).toBe(true);
    expect(isOptionKey('nope')).toBe(false);
    expect(isOptionKey(null)).toBe(false);
  });

  it('reads the consultation types', async () => {
    jest.mocked(api).mockResolvedValue({ types: TEST_TYPES });

    await expect(getConsultationTypes()).resolves.toEqual(TEST_TYPES);
    expect(api).toHaveBeenCalledWith('/consultations/types', { auth: false });
  });
});
