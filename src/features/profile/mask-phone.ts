const MASK = '•••';
const VISIBLE_DIGITS = 4;
// +1 and 10 digits: the US and Canada (P2·45 shows "+1 (•••) •••-2290").
const NORTH_AMERICAN_NUMBER = /^\+1\d{10}$/;

/**
 * Shows only the last four digits of a mobile number in E.164 form ("+15550142290"), so the
 * full number never appears on screen.
 */
export function maskPhone(phone: string) {
  const compact = phone.replace(/[^\d+]/g, '');
  const lastDigits = compact.slice(-VISIBLE_DIGITS);
  if (NORTH_AMERICAN_NUMBER.test(compact)) return `+1 (${MASK}) ${MASK}-${lastDigits}`;
  return `+${MASK} ${MASK} ${lastDigits}`;
}
