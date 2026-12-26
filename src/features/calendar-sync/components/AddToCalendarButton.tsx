'use client';

import { useState, type ReactNode } from 'react';

import { Button, type ButtonVariant } from '@/components/ui/Button';
import { CalendarCheckIcon, CalendarIcon } from '@/components/ui/icons';
import { Skeleton, SkeletonGroup, type SkeletonTone } from '@/components/ui/Skeleton';
import { cn } from '@/lib/utils';

import { useCalendarSync } from '../hooks/useCalendarSync';
import type { CalendarKind } from '../sync-state';
import { CalendarSyncDialog } from './CalendarSyncDialog';

const HEIGHTS = { sm: 'h-10', md: 'h-12' } as const;

type AddToCalendarButtonProps = {
  /** The program's spots also count the older program-only link as synced. */
  calendar?: CalendarKind;
  /**
   * Once synced: 'hide' (cards, heroes) or 'show' a quiet "Calendar synced" in its place, which
   * opens the dialog to add it on another device (page headers).
   */
  whenSynced?: 'hide' | 'show';
  variant?: ButtonVariant;
  size?: keyof typeof HEIGHTS;
  /** The surface under the loading placeholder: 'brand' on the navy panels. */
  tone?: SkeletonTone;
  className?: string;
  children?: ReactNode;
};

/** "Sync calendar": the same button wherever it appears, hidden once their calendar has it. */
export function AddToCalendarButton({
  calendar = 'consultations',
  whenSynced = 'hide',
  variant,
  size = 'md',
  tone,
  className,
  children = 'Sync calendar',
}: AddToCalendarButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { status } = useCalendarSync(calendar);
  const isShowingSynced = status === 'synced' && whenSynced === 'show';
  // Kept while the dialog is open, so it doesn't vanish under them the moment Google syncs.
  const isShowingButton =
    status === 'not-synced' || (status === 'synced' && !isShowingSynced && isOpen);
  const open = () => setIsOpen(true);

  return (
    <>
      {status === 'checking' && (
        <SkeletonGroup label="Checking your calendar" className={cn('flex min-w-40', className)}>
          <Skeleton tone={tone} className={cn('w-full', HEIGHTS[size])} />
        </SkeletonGroup>
      )}
      {isShowingSynced && (
        <Button
          variant="tertiary"
          size={size}
          className={className}
          aria-haspopup="dialog"
          onClick={open}
        >
          <CalendarCheckIcon className="size-4 text-success-strong" />
          Calendar synced
        </Button>
      )}
      {isShowingButton && (
        <Button
          variant={variant}
          size={size}
          className={className}
          aria-haspopup="dialog"
          onClick={open}
        >
          <CalendarIcon className="size-4" />
          {children}
        </Button>
      )}
      <CalendarSyncDialog isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  );
}
