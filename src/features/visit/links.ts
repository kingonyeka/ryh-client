import { consultationHref } from '@/features/consultations';

/** How long they were on the call, worked out in the browser: the API doesn't say. */
export const MINUTES_PARAM = 'min';

export function endedHref(bookingId: string, minutes?: number) {
  const path = `${consultationHref(bookingId)}/ended`;
  return minutes ? `${path}?${MINUTES_PARAM}=${minutes}` : path;
}
