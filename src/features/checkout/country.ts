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

/** "NG" for Africa/Lagos; "US" for anywhere else (or no zone). */
export function countryFromTimeZone(timeZone: string | null | undefined) {
  return (timeZone && COUNTRY_BY_TIME_ZONE[timeZone]) || DEFAULT_COUNTRY;
}
