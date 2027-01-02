'use client';

import { useRouter } from 'next/navigation';
import { useId, useState } from 'react';

import calendarImage from '@/assets/portal/calendar-done.png';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { ContentImage } from '@/components/ui/ContentImage';
import { Drawer } from '@/components/ui/Drawer';
import { BellIcon, CalendarIcon, ShieldIcon } from '@/components/ui/icons';
import { Radio } from '@/components/ui/Radio';
import { TextareaField } from '@/components/ui/TextareaField';
import { getErrorCode } from '@/lib/api-client';

import {
  CANCEL_NOTE_MAX_LENGTH,
  CANCEL_REASONS,
  cancelledHref,
  cancelReasonText,
  cancelState,
  CLOSED_BY_ERROR,
  formatWhen,
  isFollowUp,
  rescheduleHref,
  rescheduleState,
  visitNoun,
} from '../change-visit';
import { useCancelBooking } from '../hooks/useChangeBooking';
import { useKeptWhile } from '../hooks/useKeptWhile';
import type { MemberBooking } from '../schemas';
import { ChangeClosed, closedTitle } from './ChangeClosed';
import { CurrentBooking, FreeChangeNote, QuietChip } from './ChangeParts';

/** RS·04: move it instead of cancelling. */
function MoveInstead({ booking, onLeave }: { booking: MemberBooking; onLeave: () => void }) {
  return (
    <div className="relative overflow-hidden rounded-md bg-navy-100 p-6">
      <div className="pr-16 md:pr-28">
        <h3 className="text-body-lg font-bold text-heading">Could another time work instead?</h3>
        <p className="mt-1 text-body text-muted">
          {isFollowUp(booking) && 'This is when Dr. Dieter checks in on how things are going. '}
          Moving it is free and takes a minute.
        </p>
      </div>
      <ButtonLink
        href={rescheduleHref(booking.id)}
        variant="secondary"
        size="md"
        className="mt-4 px-6"
        onClick={onLeave}
      >
        <CalendarIcon className="size-5" />
        Pick another time
      </ButtonLink>
      <div className="absolute top-3 right-3 size-18 md:size-27">
        <ContentImage src={calendarImage} alt="" fill sizes="108px" className="object-contain" />
      </div>
    </div>
  );
}

type CancelDrawerProps = {
  booking: MemberBooking;
  now: Date;
  isOpen: boolean;
  onClose: () => void;
};

/** RS·04: cancel a visit, or move it instead. Inside 24 hours it's RS·06. */
export function CancelDrawer({ booking: current, now, isOpen, onClose }: CancelDrawerProps) {
  const router = useRouter();
  const reasonName = useId();
  const [reason, setReason] = useState<string>();
  const [note, setNote] = useState('');
  const cancel = useCancelBooking(current.id, () => router.push(cancelledHref(current.id)));
  // Cancelled: the cache already says so; the drawer stays as it was until the next page shows.
  const booking = useKeptWhile(current, cancel.isPending || cancel.isSuccess);

  const { visitType, visit, orderId, startsAt } = booking;
  const refusedAs = CLOSED_BY_ERROR[getErrorCode(cancel.error) ?? ''];
  const state = refusedAs ?? cancelState(booking, now);

  if (state !== 'open') {
    return (
      <Drawer
        isOpen={isOpen}
        onClose={onClose}
        eyebrow={visitType.shortName}
        title={closedTitle(state, booking)}
        footer={<FreeChangeNote booking={booking} />}
      >
        <ChangeClosed booking={booking} now={now} state={state} onKeep={onClose} />
      </Drawer>
    );
  }

  // Once it's cancelled the buttons stay busy until the next page shows.
  const isCancelling = cancel.isPending || cancel.isSuccess;

  const footer = (
    <>
      {cancel.isError && (
        <Alert tone="error" title="We couldn't cancel your visit" className="mb-4">
          Please check your connection and try again.
        </Alert>
      )}
      <p className="flex items-center gap-2 text-caption text-muted">
        <BellIcon className="size-4 shrink-0" />
        Dr. Dieter and the care team are notified if you cancel.
      </p>
      <div className="mt-4 flex flex-col-reverse gap-3 md:grid md:grid-cols-2">
        <Button variant="secondary" isFullWidth disabled={isCancelling} onClick={onClose}>
          Keep my visit
        </Button>
        <Button
          isFullWidth
          className="bg-error-600 enabled:hover:bg-error-700 enabled:active:bg-error-800"
          isLoading={isCancelling}
          loadingLabel="Cancelling your visit…"
          onClick={() => cancel.mutate(cancelReasonText(reason, note))}
        >
          Cancel visit
        </Button>
      </div>
    </>
  );

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      eyebrow={visitType.shortName}
      title={`Cancel your ${visitNoun(booking)}?`}
      footer={footer}
    >
      <CurrentBooking startsAt={startsAt}>
        <QuietChip>{visitType.minutes} min</QuietChip>
      </CurrentBooking>

      {rescheduleState(booking, now) === 'open' && (
        <MoveInstead booking={booking} onLeave={onClose} />
      )}

      <fieldset disabled={isCancelling}>
        <legend className="sr-only">What&apos;s the reason? (optional)</legend>
        <div aria-hidden="true" className="flex items-baseline justify-between gap-4">
          <span className="text-body font-bold text-heading">What&apos;s the reason?</span>
          <span className="text-caption text-muted">Optional · helps the care team</span>
        </div>
        <div className="mt-4 grid gap-x-4 gap-y-6 min-[24rem]:grid-cols-2">
          {CANCEL_REASONS.map((label) => (
            <Radio
              key={label}
              name={reasonName}
              value={label}
              label={label}
              checked={reason === label}
              onChange={() => setReason(label)}
            />
          ))}
        </div>
        <TextareaField
          label="Anything else the care team should know? (optional)"
          labelClassName="sr-only"
          placeholder="Anything else the care team should know? (optional)"
          maxLength={CANCEL_NOTE_MAX_LENGTH}
          className="mt-4"
          value={note}
          onChange={(event) => setNote(event.target.value)}
        />
      </fieldset>

      <div className="flex items-start gap-3 rounded-md bg-success-25 px-4 py-3 text-body text-heading">
        <ShieldIcon className="size-5 shrink-0 text-success-500" />
        <div>
          <p className="font-bold">
            {visit && !visit.rebookRequested
              ? `Free to cancel until ${formatWhen(visit.changeBy)}`
              : 'Free to cancel'}
          </p>
          {orderId && (
            <p className="text-body-sm text-muted">
              You&apos;ll be refunded in full. It shows on your card in 5 to 10 business days.
            </p>
          )}
        </div>
      </div>
    </Drawer>
  );
}
