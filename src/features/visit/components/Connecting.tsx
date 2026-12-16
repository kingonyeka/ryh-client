'use client';

import { useEffect } from 'react';

import doctorImage from '@/assets/marketing/about/dr-dieter.jpg';
import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { ContentImage } from '@/components/ui/ContentImage';
import {
  AlertTriangleIcon,
  CheckCircleIcon,
  CloseIcon,
  LockIcon,
  MinusIcon,
} from '@/components/ui/icons';
import { Logo } from '@/components/ui/Logo';
import { consultationHref } from '@/features/consultations';
import { cn } from '@/lib/utils';

const READY_TITLE = 'Dr. Dieter let you in';

type ConnectingProps = {
  bookingId: string;
  visitName: string;
  doctorName: string;
  /** "Camera on", "Mic on", "AI notes on" */
  checks: readonly { label: string; isOn: boolean }[];
  hasFailed: boolean;
  onRetry: () => void;
};

/** P2·26: let in, on the way to the room; or why it didn't work. */
export function Connecting({
  bookingId,
  visitName,
  doctorName,
  checks,
  hasFailed,
  onRetry,
}: ConnectingProps) {
  // They may be in another tab while they wait: the tab itself says it's time.
  useEffect(() => {
    const previous = document.title;
    document.title = READY_TITLE;
    return () => {
      document.title = previous;
    };
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-navy-900 text-on-brand">
      <header className="grid h-20 shrink-0 grid-cols-[1fr_auto] items-center gap-4 px-6 md:grid-cols-[1fr_auto_1fr] md:px-8">
        <Logo className="h-8 md:h-9" />
        <p className="hidden text-body text-on-brand-muted md:block">{visitName}</p>
        <p className="flex items-center gap-2 justify-self-end rounded-md bg-navy-950 px-3 py-2 text-body-sm font-semibold">
          <LockIcon className="size-4" />
          Private &amp; encrypted
        </p>
      </header>
      <main className="flex flex-1 flex-col items-center justify-center px-6 pb-12 text-center">
        <span className="relative flex size-64 items-center justify-center rounded-full bg-navy-950/40 md:size-80">
          <span className="relative size-32 overflow-hidden rounded-full border-4 border-on-brand md:size-38">
            <ContentImage
              src={doctorImage}
              alt=""
              fill
              sizes="152px"
              className="object-cover object-top"
            />
          </span>
        </span>
        {hasFailed ? (
          <div role="alert" className="mt-6 max-w-120">
            <p className="inline-flex items-center gap-2 rounded-md bg-warning-400 px-3 py-1.5 text-body-sm font-semibold text-foreground">
              <AlertTriangleIcon className="size-4" />
              Not connected
            </p>
            <h1 className="mt-5 text-h2 md:text-tagline">We couldn&apos;t open the call</h1>
            <p className="mt-3 text-body-lg text-on-brand-muted">
              {doctorName} is still there. Check your connection and try again. If it keeps
              happening, try Chrome or Safari.
            </p>
          </div>
        ) : (
          <div role="status" className="mt-6">
            <p className="inline-flex items-center gap-2 rounded-md bg-success-800 px-3 py-1.5 text-body-sm font-semibold">
              <CheckCircleIcon className="size-4" />
              Admitted
            </p>
            <h1 className="mt-5 text-h2 md:text-tagline">{doctorName} let you in</h1>
            <p className="mt-3 text-body-lg text-on-brand-muted">
              Connecting securely… this takes a few seconds.
            </p>
          </div>
        )}
        {!hasFailed && (
          <>
            <span
              aria-hidden="true"
              className="mt-6 block h-2 w-80 max-w-full overflow-hidden rounded-full bg-navy-950"
            >
              <span className="block h-full w-2/3 rounded-full bg-primary motion-safe:animate-pulse" />
            </span>
            <ul className="mt-8 flex flex-wrap justify-center gap-3">
              {checks.map(({ label, isOn }) => {
                const Icon = isOn ? CheckCircleIcon : MinusIcon;
                return (
                  <li
                    key={label}
                    className="flex items-center gap-2 rounded-md bg-navy-950 px-3 py-2 text-body-sm font-semibold"
                  >
                    <Icon
                      className={cn('size-4', isOn ? 'text-success-300' : 'text-on-brand-muted')}
                    />
                    {label} {isOn ? 'on' : 'off'}
                  </li>
                );
              })}
            </ul>
          </>
        )}
        <div className="mt-10 flex flex-col items-center gap-2">
          {hasFailed && (
            <Button className="px-8" onClick={onRetry}>
              Try again
            </Button>
          )}
          <ButtonLink
            href={consultationHref(bookingId)}
            variant="tertiary"
            size="md"
            className="text-on-brand-muted hover:bg-on-brand/10 active:bg-on-brand/20"
          >
            <CloseIcon className="size-4" />
            Cancel
          </ButtonLink>
        </div>
      </main>
    </div>
  );
}
