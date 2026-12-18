import Link from 'next/link';
import { Fragment, type ReactNode } from 'react';

import { cn } from '@/lib/utils';

import { AuthBottomLink, AuthTopLink } from './AuthTopLink';

/** A plain eyebrow part, or one that links back (e.g. "Log in" on the reset-password screens). */
export type AuthCardEyebrowPart = string | { label: string; href: string };

export type AuthCardProps = {
  /** Eyebrow parts, e.g. ['Step 1 of 3', 'Your details'] or ['Log in', 'Reset password']. */
  eyebrow: readonly AuthCardEyebrowPart[];
  /** Between eyebrow parts: sign-up uses a middle dot, log-in breadcrumbs a slash. */
  separator?: '·' | '/';
  /** Sign-up's step bar under the eyebrow. The eyebrow already says "Step N of 3" in words. */
  progress?: { current: number; total: number };
  /** Above the title, e.g. the clock on DA·04 (which then has a smaller title). */
  icon?: ReactNode;
  title: string;
  description?: ReactNode;
  /** The tall first step starts 52px higher on desktop than the others, as drawn. */
  isTall?: boolean;
  children?: ReactNode;
};

const partLabel = (part: AuthCardEyebrowPart) => (typeof part === 'string' ? part : part.label);

/**
 * Eyebrow (the current part emphasised), an optional step bar, the card with the page's <h1>, and
 * the flow's switch link (beside the eyebrow from 1200px, under the card below that).
 */
export function AuthCard({
  eyebrow,
  separator = '·',
  progress,
  icon,
  title,
  description,
  isTall,
  children,
}: AuthCardProps) {
  const lastIndex = eyebrow.length - 1;

  return (
    <>
      <div
        className={cn('flex items-center justify-between gap-4', !isTall && 'lg:mt-13 short:mt-6')}
      >
        <p className="text-caption font-bold text-muted uppercase">
          {eyebrow.map((part, index) => (
            <Fragment key={partLabel(part)}>
              {index > 0 && <span aria-hidden="true"> {separator} </span>}
              {typeof part === 'string' ? (
                <span className={cn(index === lastIndex && 'text-heading')}>{part}</span>
              ) : (
                <Link
                  href={part.href}
                  className="rounded-sm underline-offset-2 hover:text-heading hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                >
                  {part.label}
                </Link>
              )}
            </Fragment>
          ))}
        </p>
        <AuthTopLink />
      </div>
      {progress && (
        <div aria-hidden="true" data-testid="step-progress" className="mt-3 flex gap-2">
          {Array.from({ length: progress.total }, (_, index) => (
            <span
              key={index}
              className={cn(
                'h-1 flex-1 rounded-full',
                index < progress.current ? 'bg-primary' : 'bg-border',
              )}
            />
          ))}
        </div>
      )}
      <section
        className={cn(
          'rounded-lg border border-border bg-background px-5 py-6 md:p-12 short:px-8 short:py-5',
          progress ? 'mt-4 lg:mt-3' : 'mt-6 lg:mt-5',
        )}
      >
        {icon && <div className="mb-6 md:mb-10 short:mb-4">{icon}</div>}
        <h1
          className={cn(
            'text-h1-mobile font-bold text-heading',
            icon ? 'md:mb-10 short:mb-4' : 'md:text-h1',
          )}
        >
          {title}
        </h1>
        {description && <div className="mt-4 text-base text-muted">{description}</div>}
        {children}
      </section>
      <AuthBottomLink />
    </>
  );
}
