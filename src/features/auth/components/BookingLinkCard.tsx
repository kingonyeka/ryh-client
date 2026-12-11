import type { ComponentType, ReactNode } from 'react';

import { LockIcon, type IconProps } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

const TILE_TONES = {
  orange: 'bg-orange-100 text-primary',
  green: 'bg-success-50 text-success-800',
  yellow: 'bg-warning-400 text-heading',
} as const;

type BookingLinkCardProps = {
  icon: ComponentType<IconProps>;
  tone: keyof typeof TILE_TONES;
  title: string;
  description: ReactNode;
  /** The reassurance line under the card. */
  footnote: string;
  children?: ReactNode;
};

/** 16, 16c, 51: the card behind the booking email link, with its icon tile and footnote. */
export function BookingLinkCard({
  icon: Icon,
  tone,
  title,
  description,
  footnote,
  children,
}: BookingLinkCardProps) {
  return (
    <div className="px-6 pt-6 pb-16 md:px-8 md:pt-28">
      <div className="mx-auto max-w-140">
        <section className="rounded-lg border border-border bg-background p-5 md:p-12">
          <span
            className={cn('flex size-14 items-center justify-center rounded-md', TILE_TONES[tone])}
          >
            <Icon className="size-6" />
          </span>
          <h1 className="mt-5 text-h2 text-heading md:text-h1">{title}</h1>
          <div className="mt-2 text-body-lg text-foreground">{description}</div>
          {children}
        </section>
        <p className="mt-6 flex items-start justify-center gap-2 text-caption text-muted md:items-center">
          <LockIcon className="size-4 shrink-0 text-success-500" />
          {footnote}
        </p>
      </div>
    </div>
  );
}
