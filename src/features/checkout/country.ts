// Everyone pays in US dollars through Stripe (user, 2026-12-21). The API still takes the buyer's
// country with a quote (references/api-reference.md → Payments): their address when they have
// one, else the US. Prices are no longer guessed from the time zone.

export const DEFAULT_COUNTRY = 'US';

/** What every price is shown in and every payment charged in. */
export const CHECKOUT_CURRENCY = 'USD' as const;

type Buyer = { address?: { country: string } | null };

/** The country sent with a quote: the member's address, else the US. */
export function buyerCountry(account: Buyer | null | undefined) {
  return account?.address?.country ?? DEFAULT_COUNTRY;
}
