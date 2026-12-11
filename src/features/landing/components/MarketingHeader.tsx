import { ButtonLink } from '@/components/ui/ButtonLink';
import { ArrowRightIcon } from '@/components/ui/icons';
import { Logo } from '@/components/ui/Logo';

import { CTA_ROUTES, BOOK_CONSULTATION_LABEL } from '../constants';

import { HeaderAccountLink } from './HeaderAccountLink';
import { MarketingNav } from './MarketingNav';
import { MobileMenu } from './MobileMenu';

/**
 * Header of every public page (A1, 02–09): logo, navigation, Sign in and Book a Consultation.
 * Below 1200px the navigation moves into MobileMenu. Pinned to the top while the page scrolls (user).
 */
export function MarketingHeader() {
  return (
    <header className="sticky top-0 z-40 shrink-0 bg-surface">
      {/* Full width with the dashboard header's padding and height (user), so both line up. */}
      <div className="flex h-18 items-center justify-between gap-6 px-6 md:px-8 lg:px-12">
        <Logo variant="dark" className="h-8 lg:h-10" />
        <div className="hidden lg:block">
          <MarketingNav />
        </div>
        <div className="hidden items-center gap-3 lg:flex">
          <HeaderAccountLink />
          <ButtonLink
            href={CTA_ROUTES.book}
            size="md"
            className="gap-2 px-6 text-label whitespace-nowrap"
          >
            {BOOK_CONSULTATION_LABEL}
            <ArrowRightIcon />
          </ButtonLink>
        </div>
        <MobileMenu />
      </div>
    </header>
  );
}
