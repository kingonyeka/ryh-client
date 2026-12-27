import { TEST_PRODUCTS } from '@/features/checkout/test-data';
import { api } from '@/lib/api-client';

import { getConsultationTypes, joinConsultationWaitlist } from './api';
import { buildOptions, continueHref, isOptionKey } from './options';
import { TEST_TYPES } from './test-data';

jest.mock('@/lib/api-client', () => ({ api: jest.fn() }));

const ALL = { types: TEST_TYPES, products: TEST_PRODUCTS, currency: 'USD' };
const REASON = 'Your answers point to an early pattern, so a short call is the best first step.';

describe('buildOptions', () => {
  it('lists Fit then Strategy, by their short names (BK·01)', () => {
    expect(buildOptions(ALL).map((o) => [o.key, o.title])).toEqual([
      ['fit', 'Fit Consultation'],
      ['strategy', 'Strategy Consultation'],
    ]);
  });

  it('prices the Fit Consultation and its 90-day Reset credit', () => {
    const [fit] = buildOptions(ALL);

    expect(fit).toMatchObject({
      chips: ['30 min', 'Video call', 'With Dr. Dieter'],
      price: { amount: '$149', exact: '$149.00 USD', currency: 'USD' },
      hasCredit: true,
      creditLine: 'Your $149 counts toward the 12-week Reset if you join within 90 days.',
      isRecommended: false,
    });
    expect(fit?.reason).toBeUndefined();
  });

  it('gives Strategy its written plan and no credit', () => {
    const strategy = buildOptions(ALL)[1];

    expect(strategy).toMatchObject({
      chips: ['75 min', 'Video call', 'With Dr. Dieter', 'Written plan'],
      price: { amount: '$397' },
      hasCredit: false,
    });
    expect(strategy?.creditLine).toBeUndefined();
  });

  it('marks what the assessment recommends, with its reason', () => {
    const options = buildOptions({
      ...ALL,
      recommended: { slug: 'strategy-consultation', reason: REASON },
    });

    expect(options[0]?.isRecommended).toBe(false);
    expect(options[1]).toMatchObject({
      isRecommended: true,
      reason:
        'Based on your assessment: your answers point to an early pattern, so a short call is the best first step.',
    });
  });

  it('keeps a reason that starts with a name or an acronym as written', () => {
    const [fit] = buildOptions({
      ...ALL,
      recommended: { slug: 'fit-consultation', reason: 'BMI 36 and two drivers.' },
    });

    expect(fit?.reason).toBe('Based on your assessment: BMI 36 and two drivers.');
  });

  it('leaves out what has not loaded, and a price it does not know', () => {
    expect(buildOptions({ currency: 'USD' })).toEqual([]);
    const [fit] = buildOptions({ types: TEST_TYPES, currency: 'USD' });
    expect(fit?.price).toBeUndefined();
    expect(fit?.creditLine).toBeUndefined();
  });
});

describe('helpers', () => {
  it('recognises the consultations and sends Continue to the time', () => {
    expect(isOptionKey('fit')).toBe(true);
    expect(isOptionKey('reset')).toBe(false);
    expect(isOptionKey(null)).toBe(false);
    expect(continueHref('strategy')).toBe('/book/time?type=strategy');
  });

  it('reads the consultation types and whether bookings are open', async () => {
    jest.mocked(api).mockResolvedValue({ acceptingBookings: false, types: TEST_TYPES });

    await expect(getConsultationTypes()).resolves.toEqual({
      acceptingBookings: false,
      types: TEST_TYPES,
    });
    expect(api).toHaveBeenCalledWith('/consultations/types', { auth: false });
  });

  it('joins the waitlist', async () => {
    const entry = { id: 'w-1', email: 'test@example.com', visitType: 'fit', position: 3 };
    jest.mocked(api).mockResolvedValue(entry);

    await expect(
      joinConsultationWaitlist({ email: 'test@example.com', visitType: 'fit' }),
    ).resolves.toEqual(entry);
    expect(api).toHaveBeenCalledWith('/consultations/waitlist', {
      method: 'POST',
      body: { email: 'test@example.com', visitType: 'fit' },
    });
  });
});
