// Where the buyer is decides how they pay (references/api-reference.md → Payments): these
// countries pay in their own currency through Paystack, everyone else in USD through Stripe.
// A guest has no address, so the booking's time zone is the best guess (user, 2026-12-10).
const COUNTRY_BY_TIME_ZONE: Record<string, string> = {
  'Africa/Lagos': 'NG',
  'Africa/Accra': 'GH',
  'Africa/Nairobi': 'KE',
  'Africa/Johannesburg': 'ZA',
};

export const DEFAULT_COUNTRY = 'US';

const CURRENCY_BY_COUNTRY: Record<string, string> = {
  NG: 'NGN',
  GH: 'GHS',
  KE: 'KES',
  ZA: 'ZAR',
};

/** What checkout charges in by default, and what a product without a local price is sold in. */
export const DEFAULT_CURRENCY = 'USD' as const;

type Buyer = { address?: { country: string } | null; timeZone: string | null };

/** Where someone pays from: their address, else a guess from their (or the browser's) time zone. */
export function buyerCountry(account: Buyer | null | undefined, viewerZone?: string) {
  return account?.address?.country ?? countryFromTimeZone(account?.timeZone ?? viewerZone);
}

/** "NGN" for NG; "USD" for countries checkout charges in dollars. */
export function currencyOf(country: string): string {
  return CURRENCY_BY_COUNTRY[country] ?? DEFAULT_CURRENCY;
}

/** "NG" for Africa/Lagos; "US" for anywhere else (or no zone). */
export function countryFromTimeZone(timeZone: string | null | undefined) {
  return (timeZone && COUNTRY_BY_TIME_ZONE[timeZone]) || DEFAULT_COUNTRY;
}
