/** "ET" for America/New_York; empty when the account has no time zone or it isn't known. */
export function zoneName(timeZone: string | null) {
  if (!timeZone) return '';
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone,
      timeZoneName: 'shortGeneric',
    }).formatToParts(new Date(0));
    return parts.find((part) => part.type === 'timeZoneName')?.value ?? '';
  } catch {
    return '';
  }
}
