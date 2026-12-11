import { api } from '@/lib/api-client';

import { getProducts } from './api';
import { formatPrice, priceOf } from './products';
import { TEST_PRODUCTS } from './test-data';

jest.mock('@/lib/api-client', () => ({ api: jest.fn() }));

describe('getProducts', () => {
  it('reads GET /products', async () => {
    jest.mocked(api).mockResolvedValue({ currencies: ['USD'], products: TEST_PRODUCTS });

    await expect(getProducts()).resolves.toEqual(TEST_PRODUCTS);
    expect(api).toHaveBeenCalledWith('/products');
  });
});

describe('priceOf', () => {
  it('finds a product price in USD, or another currency', () => {
    expect(priceOf(TEST_PRODUCTS, 'fit-consultation')?.unitAmount).toBe(14900);
    expect(priceOf(TEST_PRODUCTS, '12-week-reset', 'NGN')?.unitAmount).toBe(250000000);
  });

  it('has nothing for an unknown product, a missing currency or no products yet', () => {
    expect(priceOf(TEST_PRODUCTS, 'nope')).toBeUndefined();
    expect(priceOf(TEST_PRODUCTS, 'fit-consultation', 'NGN')).toBeUndefined();
    expect(priceOf(undefined, 'fit-consultation')).toBeUndefined();
  });
});

describe('formatPrice', () => {
  it('drops the cents from whole amounts', () => {
    expect(formatPrice(149700)).toBe('$1,497');
    expect(formatPrice(54950)).toBe('$549.50');
  });
});
