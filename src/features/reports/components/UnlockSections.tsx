'use client';

import { ButtonLink } from '@/components/ui/ButtonLink';
import { LockIcon, StethoscopeIcon } from '@/components/ui/icons';

import { CREDIT_DAYS, useFitPrice } from '../hooks/useFitPrice';
import { BOOK_FIT_HREF } from '../links';

// The blurred lines are made up, and hidden from screen readers.
const LOCKED = [
  {
    title: "Dr. Dieter's review",
    detail: 'What your drivers mean for you, in plain language.',
    preview: ['Your patterns are linked, so we start', 'with meal timing before anything else.'],
  },
  {
    title: 'Measurements & targets',
    detail: 'Your starting point and a safe target.',
    preview: ['Starting weight and target', 'Waist goal by week 12'],
  },
  {
    title: 'Your personal plan',
    detail: 'Small steps for nutrition, movement and sleep.',
    preview: ['1. Eat your main meal earlier', '2. Walk 20 minutes, 5 days a week'],
  },
] as const;

/** RP·02, before the consultation: what it adds, and booking it. */
export function UnlockSections() {
  const price = useFitPrice();

  return (
    <>
      <section aria-labelledby="unlocks-title" className="mt-4">
        <div className="flex items-center gap-3">
          <LockIcon className="size-6 text-heading" />
          <div>
            <h2 id="unlocks-title" className="text-subheading text-heading">
              Unlocks after your consultation
            </h2>
            <p className="text-body-compact text-muted">
              Dr. Dieter reviews your answers with you on a video call, then adds these sections.
            </p>
          </div>
        </div>
        <ul className="mt-4 grid gap-4 md:grid-cols-3">
          {LOCKED.map(({ title, detail, preview }) => (
            <li key={title} className="rounded-lg border border-border bg-background p-5 lg:p-6">
              <div className="flex gap-3">
                <span
                  aria-hidden="true"
                  className="flex size-10 shrink-0 items-center justify-center rounded-md bg-surface text-heading"
                >
                  <LockIcon />
                </span>
                <div className="min-w-0">
                  <h3 className="text-body-md font-semibold text-heading">{title}</h3>
                  <p className="text-caption text-muted">{detail}</p>
                </div>
              </div>
              <div aria-hidden="true" className="mt-4 rounded-md bg-surface p-4 select-none">
                <div className="text-body-compact text-muted blur-xs">
                  {preview.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>
      <section
        aria-labelledby="unlock-title"
        className="flex flex-col gap-5 rounded-lg border border-orange-100 bg-orange-50 p-5 md:p-7 lg:flex-row lg:items-center lg:gap-6"
      >
        <span
          aria-hidden="true"
          className="hidden size-14 shrink-0 items-center justify-center rounded-lg bg-background text-orange-700 md:flex"
        >
          <StethoscopeIcon className="size-6" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 id="unlock-title" className="text-subheading text-heading">
            Unlock your full report
          </h2>
          <p className="mt-1 text-body-compact text-foreground">
            Book a 30-min Fit Consultation. Dr. Dieter goes through this profile with you and
            completes your report. {price ? `The ${price} is` : "It's"} credited to the 12-week
            Reset if you enroll within {CREDIT_DAYS} days.
          </p>
        </div>
        <div className="flex flex-col gap-3 whitespace-nowrap md:flex-row">
          <ButtonLink href="/book" variant="secondary" size="md">
            See all options
          </ButtonLink>
          <ButtonLink href={BOOK_FIT_HREF} size="md">
            Book consultation{price && ` · ${price}`}
          </ButtonLink>
        </div>
      </section>
    </>
  );
}
