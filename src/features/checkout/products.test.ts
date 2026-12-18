import { api } from '@/lib/api-client';

import { getProducts } from './api';
import { fillPrices, listPrice } from './list-prices';
import { formatPrice, priceOf } from './products';
import { TEST_PRODUCTS } from './test-data';

jest.mock('@/lib/api-client', () => ({ api: jest.fn() }));

describe('getProducts', () => {
  it('reads GET /products', async () => {
    jest.mocked(api).mockResolvedValue({ currencies: ['USD'], products: TEST_PRODUCTS });

    await expect(getProducts()).resolves.toEqual(TEST_PRODUCTS);
    expect(api).toHaveBeenCalledWith('/products', { auth: false });
  });
});

describe('priceOf', () => {
  it("finds a product's price in the currency asked for", () => {
    expect(priceOf(TEST_PRODUCTS, 'fit-consultation', 'USD')?.unitAmount).toBe(14_900);
    expect(priceOf(TEST_PRODUCTS, 'fit-consultation', 'NGN')?.unitAmount).toBe(7_500_000);
  });

  it('gives the dollar price when there is none in that currency, as checkout charges', () => {
    expect(priceOf(TEST_PRODUCTS, 'fit-consultation', 'KES')).toMatchObject({
      currency: 'USD',
      unitAmount: 14_900,
    });
  });

  it('has nothing for an unknown product, or no products yet', () => {
    expect(priceOf(TEST_PRODUCTS, 'nope', 'USD')).toBeUndefined();
    expect(priceOf(undefined, 'fit-consultation', 'USD')).toBeUndefined();
  });
});

describe('formatPrice', () => {
  it('drops the cents from whole amounts', () => {
    expect(formatPrice(149_700, 'USD')).toBe('$1,497');
    expect(formatPrice(54_950, 'USD')).toBe('$549.50');
    expect(formatPrice(7_500_000, 'NGN')).toBe('₦75,000');
  });
});

describe('listPrice and fillPrices', () => {
  it('matches the naira and dollar prices on sale', () => {
    expect(listPrice('fit', 'NGN')).toBe('₦75,000');
    expect(listPrice('fit', 'USD')).toBe('$149');
  });

  it('shows dollars for a currency with no price', () => {
    expect(listPrice('program', 'GHS')).toBe('$1,497');
  });

  it('fills in the prices in a sentence, and leaves other braces alone', () => {
    expect(fillPrices('{program} or 3 × {programInstalment}', 'NGN')).toBe(
      '₦750,000 or 3 × ₦275,000',
    );
    expect(fillPrices('{nothing} here', 'USD')).toBe('{nothing} here');
  });
});
