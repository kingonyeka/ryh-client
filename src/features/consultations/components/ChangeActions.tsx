'use client';

import { useState, type ReactNode } from 'react';

import { Button, type ButtonSize, type ButtonVariant } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { Drawer } from '@/components/ui/Drawer';
import { cn } from '@/lib/utils';

import { cancelState, rescheduleHref, rescheduleState } from '../change-visit';
import type { MemberBooking } from '../schemas';
import { CancelDrawer } from './CancelDrawer';
import { ChangeClosed, closedTitle } from './ChangeClosed';

type ChangeActionProps = {
  booking: MemberBooking;
  now: Date;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children?: ReactNode;
};

/** "Reschedule": the page to pick a new time, or a drawer saying why it can't be moved here. */
export function RescheduleAction({
  booking,
  now,
  variant = 'secondary',
  size = 'md',
  className,
  children = 'Reschedule',
}: ChangeActionProps) {
  const [isOpen, setIsOpen] = useState(false);
  const state = rescheduleState(booking, now);

  if (state === 'closed') return null;
  if (state === 'open') {
    return (
      <ButtonLink
        href={rescheduleHref(booking.id)}
        variant={variant}
        size={size}
        className={className}
      >
        {children}
      </ButtonLink>
    );
  }

  const close = () => setIsOpen(false);
  return (
    <>
      <Button variant={variant} size={size} className={className} onClick={() => setIsOpen(true)}>
        {children}
      </Button>
      <Drawer
        isOpen={isOpen}
        onClose={close}
        eyebrow={booking.visitType.shortName}
        title={closedTitle(state, booking)}
      >
        <ChangeClosed booking={booking} now={now} state={state} onKeep={close} />
      </Drawer>
    </>
  );
}

/** "Cancel visit", in red (user, 2026-12-17): opens the drawer over the page. */
export function CancelAction({
  booking,
  now,
  variant = 'tertiary',
  size = 'md',
  className,
  children = 'Cancel visit',
}: ChangeActionProps) {
  const [isOpen, setIsOpen] = useState(false);
  if (cancelState(booking, now) === 'closed') return null;

  return (
    <>
      <Button
        variant={variant}
        size={size}
        className={cn('text-error-700', className)}
        onClick={() => setIsOpen(true)}
      >
        {children}
      </Button>
      <CancelDrawer booking={booking} now={now} isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  );
}
