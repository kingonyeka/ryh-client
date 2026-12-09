import Link from 'next/link';

import { CloseIcon, LockIcon } from '@/components/ui/icons';

import { BOOK_HREF } from '../constants';

import { HeaderBar } from './HeaderBar';
import { HelpLink } from './HelpLink';

/** P2·01–09 header: logo, "Private health assessment", Help and Skip to booking. */
export function AssessmentHeader() {
  return (
    <HeaderBar
      centre={
        <p className="hidden items-center gap-2 text-body font-medium text-on-brand-muted lg:flex">
          <LockIcon className="size-4" />
          Private health assessment
        </p>
      }
      end={
        <>
          <HelpLink className="hidden md:flex" />
          <Link
            href={BOOK_HREF}
            className="hidden h-10 items-center gap-2 rounded-md border border-on-brand/40 px-4 text-body font-semibold text-on-brand hover:bg-on-brand/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus md:flex"
          >
            <CloseIcon className="size-4" />
            Skip to booking
          </Link>
        </>
      }
    />
  );
}
