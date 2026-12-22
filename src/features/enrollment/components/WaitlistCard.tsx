'use client';

import { useMutation, type UseMutationResult } from '@tanstack/react-query';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { FLAGS, useFlag } from '@/features/platform';

import { joinWaitlist } from '../api';
import { formatMoment } from '../format';
import type { Waitlist } from '../schemas';

type WaitlistCardProps = {
  /** When the next sign-ups open, if known. */
  signupsOpenAt: string | null | undefined;
  isOnWaitlist: boolean;
};

/** Not designed: no start date takes sign-ups, so offer the waitlist (they choose first). */
export function WaitlistCard({ signupsOpenAt, isOnWaitlist }: WaitlistCardProps) {
  const join = useMutation({ mutationFn: joinWaitlist });
  // The admin app can switch the waitlist off (flag `coaching.waitlist`).
  const hasWaitlist = useFlag(FLAGS.coachingWaitlist);
  const opens = signupsOpenAt ? ` Sign-ups open ${formatMoment(signupsOpenAt)}.` : '';

  if (isOnWaitlist || join.isSuccess) {
    const position = join.data?.position;
    return (
      <Alert tone="success" title="You're on the waitlist">
        {position ? `You're number ${position}. ` : ''}We&apos;ll email you when sign-ups open, and
        you&apos;ll choose your start date first for 48 hours.
      </Alert>
    );
  }
  return (
    <section className="rounded-lg border border-border bg-background p-6">
      <h2 className="text-h3 text-heading">No start dates are open right now</h2>
      <p className="mt-2 text-body-md text-muted">
        {hasWaitlist
          ? `Join the waitlist and you'll choose first when the next cohort opens.${opens}`
          : opens.trim() || 'New start dates open soon.'}
      </p>
      {hasWaitlist && <JoinButton join={join} />}
    </section>
  );
}

function JoinButton({ join }: { join: UseMutationResult<Waitlist, Error, void> }) {
  return (
    <>
      {join.isError && (
        <Alert tone="error" title="We couldn't add you" className="mt-4">
          Please check your connection and try again.
        </Alert>
      )}
      <Button
        size="md"
        className="mt-5"
        isLoading={join.isPending}
        loadingLabel="Joining…"
        onClick={() => join.mutate()}
      >
        Join the waitlist
      </Button>
    </>
  );
}
