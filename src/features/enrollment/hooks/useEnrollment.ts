'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { buyerCountry, getQuote, useProducts } from '@/features/checkout';
import { useAccount } from '@/hooks/useAccount';
import { useViewerTimeZone } from '@/hooks/useViewerTimeZone';

import {
  getAssignments,
  getCoachingMe,
  getCohorts,
  getEnrolment,
  getProgramDates,
  getQuizzes,
  getReplays,
  getSchedule,
  getWaitlist,
  joinWaitlist,
  leaveWaitlist,
} from '../api';
import { PROGRAM_SLUG } from '../content';

export const COHORTS_QUERY_KEY = ['coaching', 'cohorts'] as const;
export const COACHING_ME_QUERY_KEY = ['coaching', 'me'] as const;
export const WAITLIST_QUERY_KEY = ['coaching', 'waitlist'] as const;
const enrolmentKey = (id: string | undefined) => ['coaching', 'enrolment', id ?? ''] as const;

export function useCohorts(isEnabled = true) {
  return useQuery({ queryKey: COHORTS_QUERY_KEY, queryFn: getCohorts, enabled: isEnabled });
}

export function useCoachingMe(
  options: { isEnabled?: boolean; refetchInterval?: number | false } = {},
) {
  return useQuery({
    queryKey: COACHING_ME_QUERY_KEY,
    queryFn: getCoachingMe,
    enabled: options.isEnabled ?? true,
    refetchInterval: options.refetchInterval ?? false,
  });
}

/** The program dashboard for one enrolment; waits until there is one. */
export function useEnrolment(id: string | undefined) {
  return useQuery({
    queryKey: enrolmentKey(id),
    queryFn: () => getEnrolment(id ?? ''),
    enabled: Boolean(id),
  });
}

/** The Schedule tab; waits until there's an enrolment. */
export function useSchedule(id: string | undefined) {
  return useQuery({
    queryKey: [...enrolmentKey(id), 'schedule'],
    queryFn: () => getSchedule(id ?? ''),
    enabled: Boolean(id),
  });
}

/** The Assignments tab. */
export function useAssignments(id: string | undefined) {
  return useQuery({
    queryKey: [...enrolmentKey(id), 'assignments'],
    queryFn: () => getAssignments(id ?? ''),
    enabled: Boolean(id),
  });
}

/** The Quizzes tab. */
export function useQuizzes(id: string | undefined) {
  return useQuery({
    queryKey: [...enrolmentKey(id), 'quizzes'],
    queryFn: () => getQuizzes(id ?? ''),
    enabled: Boolean(id),
  });
}

/** The Replays tab. */
export function useReplays(id: string | undefined) {
  return useQuery({
    queryKey: [...enrolmentKey(id), 'replays'],
    queryFn: () => getReplays(id ?? ''),
    enabled: Boolean(id),
  });
}

/** Their place on the waitlist (CE·06). */
export function useWaitlist(isEnabled = true) {
  return useQuery({ queryKey: WAITLIST_QUERY_KEY, queryFn: getWaitlist, enabled: isEnabled });
}

/** "Join the waitlist" / "Leave the waitlist": the answer replaces their place. */
export function useWaitlistChange() {
  const queryClient = useQueryClient();
  const settle = () => queryClient.invalidateQueries({ queryKey: COACHING_ME_QUERY_KEY });
  const join = useMutation({
    mutationFn: joinWaitlist,
    onSuccess: (waitlist) => {
      queryClient.setQueryData(WAITLIST_QUERY_KEY, waitlist);
      return settle();
    },
  });
  const leave = useMutation({
    mutationFn: leaveWaitlist,
    onSuccess: () => {
      queryClient.setQueryData(WAITLIST_QUERY_KEY, { onWaitlist: false });
      return settle();
    },
  });
  return { join, leave };
}

/** The program's classes and deadlines, for the calendar; waits until there's an enrolment. */
export function useProgramDates(id: string | undefined) {
  return useQuery({
    queryKey: ['coaching', 'dates', id ?? ''],
    queryFn: () => getProgramDates(id ?? ''),
    enabled: Boolean(id),
  });
}

/**
 * The program's product and its price for a plan (1 = in full, 3 = monthly), in the currency the
 * member pays in: their address's country, else a guess from their time zone.
 */
export function useProgramQuote(installments: number) {
  const account = useAccount();
  const viewerZone = useViewerTimeZone();
  const products = useProducts();
  const product = products.data?.find((item) => item.slug === PROGRAM_SLUG);
  const country = buyerCountry(account.data, viewerZone);
  const quote = useQuery({
    queryKey: ['checkout-quote', product?.id, country, installments],
    queryFn: () => {
      // istanbul ignore next -- `enabled` waits for the product.
      if (!product) throw new Error('No product to quote.');
      return getQuote({ productId: product.id, country, installments });
    },
    enabled: Boolean(product) && Boolean(account.data),
  });
  return { products, product, country, quote };
}
