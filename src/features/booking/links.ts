import { ORIGIN_PARAM, PROFILE_ORIGIN } from '@/features/checkout';

export const BOOKING_PARAM = 'booking';
export const TYPE_PARAM = 'type';

export const BOOKING_ROUTES = {
  time: '/book/time',
  details: '/book/details',
  payment: '/book/payment',
} as const;

/** A booking step's URL, keeping `?from=profile` so the stepper keeps its labels. */
export function bookingStepHref(
  path: string,
  params: Record<string, string | undefined>,
  isFromProfile: boolean,
) {
  const search = new URLSearchParams();
  for (const [name, value] of Object.entries(params)) if (value) search.set(name, value);
  if (isFromProfile) search.set(ORIGIN_PARAM, PROFILE_ORIGIN);
  return `${path}?${search.toString()}`;
}

export const LEGAL_LINKS = { terms: '/terms', privacy: '/privacy' } as const;
