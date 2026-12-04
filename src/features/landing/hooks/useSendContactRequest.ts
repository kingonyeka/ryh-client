'use client';

import { useMutation } from '@tanstack/react-query';

import { ApiError } from '@/lib/api-client';

import { sendContactRequest } from '../api';
import type { ContactRequest } from '../contact-schema';

/** 409: the same request (same key) is still being processed; asking again is safe. */
const STILL_PROCESSING = 409;
const MAX_RETRIES = 2;
const RETRY_DELAY_MS = 1000;

type Variables = { request: ContactRequest; idempotencyKey: string };

export function useSendContactRequest() {
  return useMutation({
    mutationFn: ({ request, idempotencyKey }: Variables) =>
      sendContactRequest(request, { idempotencyKey }),
    retry: (failureCount, error) =>
      error instanceof ApiError && error.status === STILL_PROCESSING && failureCount < MAX_RETRIES,
    retryDelay: RETRY_DELAY_MS,
  });
}
