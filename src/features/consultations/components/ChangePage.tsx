'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';

import { ArrowLeftIcon } from '@/components/ui/icons';
import { useNow } from '@/hooks/useNow';
import { useRequireAccount } from '@/hooks/useRequireAccount';
import { getErrorCode } from '@/lib/api-client';
import type { Account } from '@/lib/auth';
import { cn } from '@/lib/utils';

import { useMemberBooking } from '../hooks/useBookings';
import type { MemberBooking } from '../schemas';
import { CONSULTATIONS_HREF } from '../visit-state';
import { BOOKING_NOT_FOUND, NotFoundAlert, RetryAlert } from './VisitAlerts';

type ChangePageProps = {
  bookingId: string;
  /** Where logging in brings them back to. */
  returnTo: string;
  /** The page's heading while it loads or fails. */
  title: string;
  skeleton: ReactNode;
  /** True while the booking is still the one from before the change: the skeleton stays. */
  isOutdated?: (booking: MemberBooking) => boolean;
  className?: string;
  children: (data: { booking: MemberBooking; now: Date; account: Account }) => ReactNode;
};

/** RS·01–05: the page around one booking, with its loading, missing and failed states. */
export function ChangePage({
  bookingId,
  returnTo,
  title,
  skeleton,
  isOutdated,
  className,
  children,
}: ChangePageProps) {
  const account = useRequireAccount(returnTo);
  const query = useMemberBooking(bookingId, Boolean(account.data));
  const now = useNow();
  const failed = account.isLoadingError ? account : query.isLoadingError ? query : undefined;
  const heading = <h1 className="sr-only">{title}</h1>;

  function renderBody() {
    if (failed) {
      return (
        <>
          {heading}
          {getErrorCode(failed.error) === BOOKING_NOT_FOUND ? (
            <NotFoundAlert />
          ) : (
            <RetryAlert
              title="We couldn't load this consultation"
              isRetrying={failed.isFetching}
              onRetry={() => void failed.refetch()}
            />
          )}
          <Link
            href={CONSULTATIONS_HREF}
            className="mt-6 inline-flex items-center gap-2 rounded-md text-body-sm font-bold text-heading hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            <ArrowLeftIcon className="size-5" />
            Consultations
          </Link>
        </>
      );
    }
    const isSettling = query.data && query.isFetching && isOutdated?.(query.data);
    if (!account.data || !query.data || !now || isSettling) {
      return (
        <>
          {heading}
          {skeleton}
        </>
      );
    }
    return children({ booking: query.data, now, account: account.data });
  }

  return (
    <main className="flex-1 px-6 pt-8 pb-10 md:px-8">
      <div className={cn('mx-auto w-full', className)}>{renderBody()}</div>
    </main>
  );
}

/** Sends them on when the page doesn't fit the booking, such as "Cancelled" for one that isn't. */
export function GoTo({ href }: { href: string }) {
  const router = useRouter();
  useEffect(() => router.replace(href), [href, router]);
  return null;
}
