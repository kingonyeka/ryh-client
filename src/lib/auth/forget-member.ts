import type { QueryClient } from '@tanstack/react-query';

import { ACCOUNT_QUERY_KEY } from './query-keys';

/**
 * The first part of the query keys that say nothing about the member: what anyone can see, and
 * emailed links (kept under their own token, and still being opened while they sign someone in).
 * Anything that isn't listed counts as the member's, so a new query is forgotten by default.
 */
const NOT_THE_MEMBERS: ReadonlySet<unknown> = new Set([
  'assessment-questions',
  'availability',
  'coaching-program',
  'consultation-types',
  'products',
  'public-courses',
  'stripe-js',
  'booking-link',
  'password-reset',
  'sign-in-link',
]);

/**
 * Drops everything loaded for the member (visits, orders, reports, messages…). Queries stay in
 * memory for minutes under keys that don't name the member, so on a shared computer the next person
 * to log in would see them. The account itself is left to the caller, which knows whether nobody is
 * signed in now or someone new is.
 */
export function forgetMemberData(queryClient: QueryClient) {
  queryClient.removeQueries({
    predicate: ({ queryKey }) =>
      queryKey[0] !== ACCOUNT_QUERY_KEY[0] && !NOT_THE_MEMBERS.has(queryKey[0]),
  });
}
