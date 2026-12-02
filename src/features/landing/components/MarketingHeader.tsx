import Link from 'next/link';

import { Logo } from '@/components/ui/Logo';
import { AUTH_LINKS } from '@/features/signup';

/** Navy bar for public pages. Placeholder until the landing design arrives. */
export function MarketingHeader() {
  return (
    <header className="flex h-18 shrink-0 items-center justify-between gap-4 bg-brand px-6 md:px-8 lg:px-14">
      <Logo className="h-8" />
      <Link
        href={AUTH_LINKS.login}
        className="rounded-sm text-right text-body-sm font-bold text-on-brand hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
      >
        Already have an account? Log in
      </Link>
    </header>
  );
}
