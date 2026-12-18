import type { ReactNode } from 'react';

import { Badge, type BadgeTone } from '@/components/ui/Badge';
import type { ButtonVariant } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { ComingSoonButton } from '@/components/ui/ComingSoonButton';
import { InfoIcon, LockIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

/** A white card, as every coaching panel is drawn. */
export function Card({
  labelledBy,
  className,
  children,
}: {
  labelledBy?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      aria-labelledby={labelledBy}
      className={cn('min-w-0 rounded-lg border border-border bg-background p-5 md:p-6', className)}
    >
      {children}
    </section>
  );
}

/** A small rounded status, e.g. "Live · Attended" or "Due Sun 31 Jan". */
export function Pill({ tone, children }: { tone: BadgeTone; children: ReactNode }) {
  return (
    <Badge tone={tone} className="rounded-full px-2 py-1 font-medium">
      {children}
    </Badge>
  );
}

export type WeekTone = 'done' | 'now' | 'later' | 'locked';

const WEEK_TONES: Record<WeekTone, string> = {
  done: 'bg-success-subtle text-success-strong',
  now: 'bg-primary text-on-primary',
  later: 'bg-surface text-muted',
  locked: 'bg-surface text-muted',
};

/** "W3" in a square: done (green), this week (orange), later (grey), or a lock. */
export function WeekBadge({ week, tone }: { week: number; tone: WeekTone }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex size-11 shrink-0 items-center justify-center rounded-md text-label font-semibold',
        WEEK_TONES[tone],
      )}
    >
      {tone === 'locked' ? <LockIcon className="size-4" /> : `W${week}`}
    </span>
  );
}

/** A list section's small heading ("DUE THIS WEEK", "JANUARY 2027"). */
export function SectionLabel({ children }: { children: ReactNode }) {
  return <h3 className="text-overline text-muted uppercase">{children}</h3>;
}

/** Label and value rows with lines between ("Due · Sun 31 Jan"). */
export function FactRows({ rows }: { rows: readonly (readonly [string, ReactNode])[] }) {
  return (
    <dl className="divide-y divide-border">
      {rows.map(([label, value]) => (
        <div key={label} className="flex items-center justify-between gap-4 py-4 text-body-sm">
          <dt className="text-muted">{label}</dt>
          <dd className="text-right font-semibold text-heading">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** A grey note with an "i" ("Late submissions are fine…"). */
export function InfoNote({ children }: { children: ReactNode }) {
  return (
    <p className="flex gap-3 rounded-md bg-surface p-4 text-caption text-muted">
      <InfoIcon className="mt-0.5 size-4 shrink-0" />
      <span>{children}</span>
    </p>
  );
}

type LaterActionProps = {
  /** Missing while the page is still to be built: the button says "coming soon". */
  href: string | undefined;
  variant?: ButtonVariant;
  className?: string;
  children: ReactNode;
};

/** A button to a coaching page, whether or not that page exists yet (see LATER_PAGES). */
export function LaterAction({ href, variant = 'primary', className, children }: LaterActionProps) {
  if (!href) {
    return (
      <ComingSoonButton variant={variant} className={className}>
        {children}
      </ComingSoonButton>
    );
  }
  return (
    <ButtonLink href={href} variant={variant} size="md" className={className}>
      {children}
    </ButtonLink>
  );
}
