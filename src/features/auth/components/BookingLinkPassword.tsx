'use client';

import { useId } from 'react';

import { AccordionPanel } from '@/components/ui/Accordion';
import { ChevronDownIcon, KeyIcon } from '@/components/ui/icons';
import { PasswordField } from '@/components/ui/PasswordField';
import { PasswordStrength } from '@/components/ui/PasswordStrength';
import { cn } from '@/lib/utils';

type BookingLinkPasswordProps = {
  isOpen: boolean;
  onToggle: () => void;
  password: string;
  onPasswordChange: (password: string) => void;
  error?: string;
};

/** 16 → 16b: "Set a password (optional)", folded until they choose to. */
export function BookingLinkPassword({
  isOpen,
  onToggle,
  password,
  onPasswordChange,
  error,
}: BookingLinkPasswordProps) {
  const buttonId = useId();
  const panelId = useId();
  const strengthId = useId();

  return (
    <div className="rounded-lg border border-border">
      <button
        id={buttonId}
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={onToggle}
        className="flex w-full items-center gap-4 rounded-lg p-4 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus md:px-6"
      >
        <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-slate-200 text-heading">
          <KeyIcon className="size-5" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-body-md text-heading">
            <span className="font-bold">Set a password</span>{' '}
            <span className="text-muted">(optional)</span>
          </span>
          <span className="block text-body-compact text-muted">Sign in faster next time</span>
        </span>
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-heading">
          <ChevronDownIcon className={cn('size-5 transition-transform', isOpen && 'rotate-180')} />
        </span>
      </button>
      <AccordionPanel id={panelId} labelledBy={buttonId} isOpen={isOpen}>
        <div className="border-t border-border px-4 pt-4 pb-5 md:px-6">
          <PasswordField
            label="Password"
            autoComplete="new-password"
            value={password}
            onChange={(event) => onPasswordChange(event.target.value)}
            aria-describedby={strengthId}
            error={error}
          />
          <PasswordStrength password={password} id={strengthId} />
        </div>
      </AccordionPanel>
    </div>
  );
}
