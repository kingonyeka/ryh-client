'use client';

import { useQueryClient } from '@tanstack/react-query';
import { redirect } from 'next/navigation';
import { useEffect, useState } from 'react';

import { AuthCard } from '@/components/ui/AuthCard';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { ClockIcon } from '@/components/ui/icons';
import { clearGuestSession } from '@/features/checkout';
import { ACCOUNT_QUERY_KEY, forgetMemberData, SIGNED_OUT_ROUTE } from '@/lib/auth';

import { readClosingNotice } from '../closing-notice';
import { deletionDay } from '../dates';

/**
 * DA·04: signed out, with the date and the way back. Only straight after deleting: a reload or a
 * direct visit goes to log in, where the account can still be kept.
 */
export function AccountClosing() {
  const queryClient = useQueryClient();
  const [notice] = useState(() => readClosingNotice(queryClient));
  const isClosing = notice !== undefined;

  // The portal is gone from the screen by now, so nothing asks for the member's data again.
  useEffect(() => {
    if (!isClosing) return;
    queryClient.setQueryData(ACCOUNT_QUERY_KEY, null);
    forgetMemberData(queryClient);
    clearGuestSession();
  }, [isClosing, queryClient]);

  if (!notice) redirect(SIGNED_OUT_ROUTE);
  const day = deletionDay(notice.scheduledFor, notice.timeZone);

  return (
    <AuthCard
      eyebrow={['Account']}
      isTall
      icon={
        <span className="flex size-14 items-center justify-center rounded-md bg-orange-100 text-accent">
          <ClockIcon className="size-7" />
        </span>
      }
      title={`Your account will be deleted on ${day}`}
      description={
        // The frame says logging in is enough; only "Keep my account" cancels the deletion.
        <>
          We&apos;ve logged you out and emailed a confirmation to {notice.sentTo}. Changed your
          mind? Log in before {day} and choose <strong>Keep my account</strong>.
        </>
      }
    >
      <div className="mt-8 flex flex-col gap-4 md:mt-10 md:gap-10 short:mt-6 short:gap-4">
        <ButtonLink href={SIGNED_OUT_ROUTE} isFullWidth>
          Log in to keep my account
        </ButtonLink>
        <ButtonLink href="/" variant="secondary" isFullWidth>
          Back to the website
        </ButtonLink>
      </div>
    </AuthCard>
  );
}
