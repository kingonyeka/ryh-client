'use client';

import { useQuery } from '@tanstack/react-query';

import { getProducts } from '../api';

// Prices change rarely; one fetch serves the whole visit.
const PRODUCTS_STALE_MS = 5 * 60 * 1000;

export const PRODUCTS_QUERY_KEY = ['products'] as const;

export function useProducts() {
  return useQuery({
    queryKey: PRODUCTS_QUERY_KEY,
    queryFn: getProducts,
    staleTime: PRODUCTS_STALE_MS,
  });
}
