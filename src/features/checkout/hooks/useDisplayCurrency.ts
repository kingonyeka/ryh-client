'use client';

import { useAccount } from '@/hooks/useAccount';
import { useViewerTimeZone } from '@/hooks/useViewerTimeZone';

import { buyerCountry, currencyOf } from '../country';

/**
 * The currency to show prices in before checkout: the one this person would be charged in (user,
 * 2026-12-17). Dollars on the server, as the visitor's time zone is only known in the browser.
 */
export function useDisplayCurrency() {
  const account = useAccount();
  const viewerZone = useViewerTimeZone();
  return currencyOf(buyerCountry(account.data, viewerZone));
}
