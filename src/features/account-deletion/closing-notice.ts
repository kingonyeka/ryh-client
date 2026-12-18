import type { QueryClient } from '@tanstack/react-query';

/** What DA·04 says. The member is signed out by then, so it's handed over, in memory only. */
export type ClosingNotice = {
  scheduledFor: string;
  /** Masked: "t•••@example.com". */
  sentTo: string;
  timeZone: string | null;
};

const CLOSING_NOTICE_KEY = ['closing-notice'] as const;

export function leaveClosingNotice(queryClient: QueryClient, notice: ClosingNotice) {
  queryClient.setQueryData(CLOSING_NOTICE_KEY, notice);
}

/** Undefined after a reload or a direct visit. */
export function readClosingNotice(queryClient: QueryClient) {
  return queryClient.getQueryData<ClosingNotice>(CLOSING_NOTICE_KEY);
}
