'use client';

import { useCallback, useEffect } from 'react';

import { secondsUntil, useCountdown } from '@/hooks/useCountdown';
import { ApiError, getErrorCode } from '@/lib/api-client';

import { RESEND_WAIT_SECONDS } from '../constants';
import { LOGIN_ERROR } from '../login-errors';

function retryAfter(error: unknown) {
  return error instanceof ApiError ? error.problem.retryAfterSeconds : undefined;
}

/**
 * The wait before "Resend link" works again (LI·04, FP·02). Starts from the server's
 * `resendAvailableAt` and restarts from `retryAfterSeconds` when a resend comes too soon.
 */
export function useResendCountdown(resendAvailableAt: string) {
  const { secondsLeft, isRunning, start } = useCountdown(RESEND_WAIT_SECONDS);

  // Read the clock after render, not during it.
  useEffect(() => {
    start(secondsUntil(resendAvailableAt) ?? RESEND_WAIT_SECONDS);
  }, [resendAvailableAt, start]);

  const restartIfTooSoon = useCallback(
    (error: unknown) => {
      if (getErrorCode(error) === LOGIN_ERROR.resendTooSoon) {
        start(retryAfter(error) ?? RESEND_WAIT_SECONDS);
      }
    },
    [start],
  );

  return { secondsLeft, isRunning, restartIfTooSoon };
}

/** A resend error worth a box: "too soon" is shown by the countdown instead. */
export function isResendErrorShown(error: unknown) {
  return getErrorCode(error) !== LOGIN_ERROR.resendTooSoon;
}
