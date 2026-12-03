import { Fragment, type ReactNode } from 'react';

import { cn } from '@/lib/utils';

export type AuthCardProps = {
  /** Eyebrow parts, e.g. ['Step 1 of 3', 'Your details'] or ['Log in', 'Reset password']. */
  eyebrow: readonly string[];
  /** Between eyebrow parts: sign-up uses a middle dot, log-in breadcrumbs a slash. */
  separator?: '·' | '/';
  title: string;
  description?: ReactNode;
  /** The tall first step starts 52px higher on desktop than the others, as drawn. */
  isTall?: boolean;
  children?: ReactNode;
};

/** Eyebrow plus white card holding the page's one <h1>. */
export function AuthCard({
  eyebrow,
  separator = '·',
  title,
  description,
  isTall,
  children,
}: AuthCardProps) {
  return (
    <>
      <p
        className={cn(
          'text-caption font-bold text-muted uppercase',
          !isTall && 'lg:mt-13 short:mt-6',
        )}
      >
        {eyebrow.map((part, index) => (
          <Fragment key={part}>
            {index > 0 && <span aria-hidden="true"> {separator} </span>}
            {part}
          </Fragment>
        ))}
      </p>
      <section className="mt-6 rounded-lg border border-border bg-background px-5 py-6 md:p-12 lg:mt-5 short:px-8 short:py-5">
        <h1 className="text-h1-mobile font-bold text-heading md:text-h1">{title}</h1>
        {description && <div className="mt-4 text-base text-muted">{description}</div>}
        {children}
      </section>
    </>
  );
}
