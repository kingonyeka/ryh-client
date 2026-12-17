import { makeProfile } from '@/features/assessment/test-data';
import { TEST_PRODUCTS } from '@/features/checkout/test-data';

import { recommendedCards } from './recommended';

describe('recommendedCards', () => {
  it('lists the program and the courses on sale, with their prices', () => {
    const cards = recommendedCards({ products: TEST_PRODUCTS, currency: 'USD' });

    expect(cards.map((card) => [card.slug, card.price?.amount, card.price?.note])).toEqual([
      ['12-week-reset', '$1,497', 'or 3 × $549'],
      ['complete-course', '$297', 'one-time'],
      ['metabolism-masterclass', '$97', 'one-time'],
    ]);
    expect(cards.some((card) => card.isMatch)).toBe(false);
    expect(cards[0]?.meta).toBe('12 weeks · Live coaching');
  });

  it('prices them in naira for people who pay in naira', () => {
    const [reset] = recommendedCards({ products: TEST_PRODUCTS, currency: 'NGN' });

    expect(reset?.price).toEqual({ amount: '₦750,000', note: 'or 3 × ₦275,000' });
  });

  it('leaves out what is not on sale, and a price it does not know', () => {
    const products = TEST_PRODUCTS.filter((product) => product.slug === 'complete-course').map(
      (product) => ({ ...product, prices: [] }),
    );

    const cards = recommendedCards({ products, currency: 'USD' });

    expect(cards).toHaveLength(1);
    expect(cards[0]?.price).toBeUndefined();
  });

  it("marks the profile's main pick before its alternatives", () => {
    const profile = makeProfile();
    const matchOf = (recommendation = profile.recommendation) =>
      recommendedCards({
        products: TEST_PRODUCTS,
        currency: 'USD',
        profile: { ...profile, recommendation },
      }).find((card) => card.isMatch)?.slug;

    // The main pick is a consultation, so the first course among the alternatives wins.
    expect(matchOf()).toBe('complete-course');
    expect(
      matchOf({
        ...profile.recommendation,
        primary: { ...profile.recommendation.primary, slug: '12-week-reset' },
      }),
    ).toBe('12-week-reset');
  });

  it('shows a credit they have, or one the course would give', () => {
    const products = TEST_PRODUCTS.map((product) =>
      product.slug === 'complete-course' ? { ...product, creditFor: ['12-week-reset'] } : product,
    );
    const credit = {
      id: 'cr-1',
      currency: 'USD',
      remaining: 14_900,
      appliesTo: [{ slug: '12-week-reset' }],
      expiresAt: null,
    };

    const [reset, course, masterclass] = recommendedCards({
      products,
      credits: [credit],
      currency: 'USD',
    });

    expect(reset?.credit).toEqual({
      text: 'Your $149 credit comes off the price',
      isTheirs: true,
    });
    expect(course?.credit).toEqual({
      text: 'Credited if you later join the 12-Week Reset',
      isTheirs: false,
    });
    expect(masterclass?.credit).toBeUndefined();
  });

  it('never shows a naira credit on a dollar price', () => {
    const credit = {
      id: 'cr-1',
      currency: 'NGN',
      remaining: 7_500_000,
      appliesTo: [{ slug: '12-week-reset' }],
      expiresAt: null,
    };
    const resetIn = (currency: string) =>
      recommendedCards({ products: TEST_PRODUCTS, credits: [credit], currency })[0];

    expect(resetIn('USD')?.credit).toBeUndefined();
    expect(resetIn('NGN')?.credit?.text).toBe('Your ₦75,000 credit comes off the price');
  });
});
