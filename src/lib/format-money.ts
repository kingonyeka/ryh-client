const CENTS_PER_UNIT = 100;

type MoneyOptions = {
  locale?: string;
  /** "$149" instead of "$149.00" (D·00's prices). Receipts always show the cents. */
  isTrimmingWholeAmounts?: boolean;
};

/** "$1,348.00", "−$149.00", "₦225,000.00"; amounts are integer cents (kobo for NGN). */
export function formatMoney(
  cents: number,
  currency: string,
  { locale = 'en-US', isTrimmingWholeAmounts = false }: MoneyOptions = {},
) {
  const amount = cents / CENTS_PER_UNIT;
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    // "₦225,000" rather than "NGN 225,000"; dollars stay "$".
    currencyDisplay: 'narrowSymbol',
    minimumFractionDigits: isTrimmingWholeAmounts && Number.isInteger(amount) ? 0 : 2,
  }).format(amount);
}
