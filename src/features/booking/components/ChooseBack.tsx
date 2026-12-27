'use client';

import Link from 'next/link';

import { ArrowLeftIcon } from '@/components/ui/icons';
import { useGuestSession } from '@/features/checkout';
import { useBackTarget } from '@/hooks/usePageHistory';

import { ASSESSMENT_HREF } from './ChooseParts';

/** The assessment's results page (BK·01 "Back to your results"). */
const RESULTS_HREF = '/assessment/profile';

/**
 * "Back to your results" after an assessment in this tab (BK·01), else "Back to assessment";
 * from another page of the app (Home's "Book a consultation"), back there.
 */
export function ChooseBack() {
  const { assessmentId } = useGuestSession();
  const back = useBackTarget(
    assessmentId
      ? { href: RESULTS_HREF, label: 'your results' }
      : { href: ASSESSMENT_HREF, label: 'assessment' },
  );
  return (
    <Link
      href={back.href}
      className="inline-flex press items-center gap-2 rounded-sm text-body font-bold text-heading focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
    >
      <ArrowLeftIcon className="size-5" />
      Back to {back.label}
    </Link>
  );
}
