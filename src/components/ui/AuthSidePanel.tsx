import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

import { Logo } from './Logo';

const TONE_CLASSES = {
  brand: 'bg-brand',
  'brand-deep': 'bg-brand-deep',
} as const;

export type AuthSidePanelProps = {
  eyebrow: string;
  tagline: ReactNode;
  intro: string;
  /** Classes for the intro paragraph's width, which differs per flow. */
  introClassName?: string;
  /** id for the list label, so the list can name itself after it (aria-labelledby). */
  listLabelId: string;
  listLabel: string;
  /** The list under the label, e.g. a NumberedList labelled by `listLabelId`. */
  children: ReactNode;
  tone?: keyof typeof TONE_CLASSES;
};

/** Desktop-only brand panel. Text only, no headings: the card title is the page's one <h1>. */
export function AuthSidePanel({
  eyebrow,
  tagline,
  intro,
  introClassName,
  listLabelId,
  listLabel,
  children,
  tone = 'brand',
}: AuthSidePanelProps) {
  return (
    <aside
      className={cn(
        // Gaps step down on short screens so the panel always fits one viewport.
        'hidden w-130 shrink-0 flex-col px-14 pt-11 pb-20 lg:flex short:pt-8 short:pb-10',
        TONE_CLASSES[tone],
      )}
    >
      <Logo />
      <p className="mt-23 text-caption font-bold text-on-brand-muted uppercase short:mt-12">
        {eyebrow}
      </p>
      <p className="mt-5 text-tagline font-bold text-on-brand">{tagline}</p>
      <p
        className={cn('mt-12 max-w-90 text-body-lg text-on-brand-muted short:mt-6', introClassName)}
      >
        {intro}
      </p>
      <p id={listLabelId} className="mt-21 text-body font-bold text-on-brand short:mt-10">
        {listLabel}
      </p>
      <div className="mt-5">{children}</div>
      <p className="mt-auto max-w-48 pt-12 text-body-sm text-on-brand-muted short:pt-6">
        HIPAA-protected. Your privacy always comes first.
      </p>
    </aside>
  );
}
