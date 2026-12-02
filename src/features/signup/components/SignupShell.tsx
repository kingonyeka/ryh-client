import Link from 'next/link';
import type { ReactNode } from 'react';

import { Logo } from '@/components/ui/Logo';

import { AUTH_LINKS } from '../constants';
import { SignupSidePanel } from './SignupSidePanel';

/**
 * Page frame for every /signup step: side panel from 1200px, navy header bar below that.
 * The Log in link sits in a column 32px wider than the card on each side, so it stays beside
 * the card on wide monitors (at 1440 this is exactly where the design puts it).
 */
export function SignupShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-surface lg:flex-row">
      <header className="flex h-18 shrink-0 items-center bg-brand px-6 md:px-8 lg:hidden">
        <Logo className="h-8" />
      </header>
      <SignupSidePanel />
      <div className="flex flex-1 flex-col px-6 pt-6 pb-10 md:px-8 md:pt-12 lg:px-12 lg:pb-16">
        <nav aria-label="Account" className="mx-auto hidden w-full max-w-156 justify-end lg:flex">
          <Link
            href={AUTH_LINKS.login}
            className="rounded-sm text-body-sm font-bold text-heading hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            Already have an account? Log in
          </Link>
        </nav>
        <main className="mx-auto flex w-full max-w-140 flex-1 flex-col lg:mt-8">{children}</main>
        <footer className="mx-auto mt-10 hidden w-full max-w-140 text-eyebrow font-bold text-muted uppercase lg:block">
          Reclaim Your Health <span aria-hidden="true">·</span> Create account
        </footer>
      </div>
    </div>
  );
}
