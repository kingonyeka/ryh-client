'use client';

import Link from 'next/link';

import { ArrowLeftIcon } from '@/components/ui/icons';
import { useBackTarget } from '@/hooks/usePageHistory';

import { ASSESSMENT_HREF } from './ChooseParts';

/**
 * "Back to assessment" as drawn, unless they came from a page of the app (Home's "Book a
 * consultation"): then back there (newest fixes).
 */
export function ChooseBack() {
  const back = useBackTarget({ href: ASSESSMENT_HREF, label: 'assessment' });
  return (
    <Link
      href={back.href}
      className="inline-flex items-center gap-2 rounded-sm text-body-compact font-semibold text-heading hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
    >
      <ArrowLeftIcon className="size-5" />
      Back to {back.label}
    </Link>
  );
}
