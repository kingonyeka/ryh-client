import Link from 'next/link';
import { Fragment, type ReactNode } from 'react';

import { Logo } from './Logo';

export type AuthFrameProps = {
  /** Desktop brand panel (see AuthSidePanel); hidden below 1200px. */
  sidePanel: ReactNode;
  /** Link above the card on desktop, e.g. "Already have an account? Log in". */
  topLink: { href: string; label: string };
  /** Footer parts under the card on desktop, joined with a middle dot. */
  footer: readonly string[];
  children: ReactNode;
};

/**
 * Page frame for the sign-up and log-in flows: side panel from 1200px, navy header bar below.
 * The top link sits in a 224px box, left-aligned, inside a 668px column centred over the card:
 * at 1440 that starts it at x=1090 as both designs draw it, and it stays beside the card on wide
 * monitors.
 */
export function AuthFrame({ sidePanel, topLink, footer, children }: AuthFrameProps) {
  return (
    <div className="flex min-h-screen flex-col bg-surface lg:flex-row">
      <header className="flex h-18 shrink-0 items-center bg-brand px-6 md:px-8 lg:hidden">
        <Logo className="h-8" />
      </header>
      {sidePanel}
      <div className="flex flex-1 flex-col px-6 pt-6 pb-10 md:px-8 md:pt-12 lg:px-12 lg:pb-16">
        <nav aria-label="Account" className="mx-auto hidden w-full max-w-167 justify-end lg:flex">
          <div className="flex w-56">
            <Link
              href={topLink.href}
              className="rounded-sm text-body-sm font-bold text-heading hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              {topLink.label}
            </Link>
          </div>
        </nav>
        <main className="mx-auto flex w-full max-w-140 flex-1 flex-col lg:mt-8">{children}</main>
        <footer className="mx-auto mt-10 hidden w-full max-w-140 text-eyebrow font-bold text-muted uppercase lg:block">
          {footer.map((part, index) => (
            <Fragment key={part}>
              {index > 0 && <span aria-hidden="true"> · </span>}
              {part}
            </Fragment>
          ))}
        </footer>
      </div>
    </div>
  );
}
