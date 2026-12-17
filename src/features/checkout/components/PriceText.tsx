'use client';

import { useDisplayCurrency } from '../hooks/useDisplayCurrency';
import { fillPrices } from '../list-prices';

/**
 * Copy with prices in it, e.g. "The {fit} is credited", in the visitor's own currency (user,
 * 2026-12-17). The page arrives in dollars and switches once the browser knows where they are.
 */
export function PriceText({ text }: { text: string }) {
  return fillPrices(text, useDisplayCurrency());
}
