import Link from 'next/link';

import { ComingSoonButton } from '@/components/ui/ComingSoonButton';
import { ArrowRightIcon } from '@/components/ui/icons';
import { Logo } from '@/components/ui/Logo';
import { AUTH_LINKS } from '@/features/signup';

import { BOOK_CONSULTATION_LABEL } from '../constants';

import { MarketingNav } from './MarketingNav';
import { MobileMenu } from './MobileMenu';

/**
 * Header of every public page (A1, 02–09): logo, navigation, Sign in and Book a Consultation.
 * Below 1200px the navigation moves into MobileMenu.
 */
export function MarketingHeader() {
  return (
    <header className="relative shrink-0 bg-surface">
      <div className="mx-auto flex h-16 max-w-360 items-center justify-between gap-6 px-6 md:px-10 lg:h-24 lg:px-20">
        <Logo variant="dark" className="h-8 lg:h-10" />
        <div className="hidden lg:block">
          <MarketingNav />
        </div>
        <div className="hidden items-center gap-7 lg:flex">
          <Link
            href={AUTH_LINKS.login}
            className="rounded-sm text-body-md font-semibold text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            Sign in
          </Link>
          <ComingSoonButton className="gap-2 px-6 text-label">
            {BOOK_CONSULTATION_LABEL}
            <ArrowRightIcon />
          </ComingSoonButton>
        </div>
        <MobileMenu />
      </div>
    </header>
  );
}
