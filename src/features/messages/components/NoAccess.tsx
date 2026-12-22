import Link from 'next/link';

import { BOOK_CONSULTATION_HREF } from '@/features/checkout';
import { cn } from '@/lib/utils';

const LINK_CLASSES =
  'rounded-sm font-bold underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';

/** Instead of a box to write in, for someone who can't message the care team. */
export function NoAccess({ reason, className }: { reason: string; className?: string }) {
  return (
    <p className={cn('rounded-md bg-surface px-4 py-3 text-body-sm text-foreground', className)}>
      {reason}{' '}
      <Link href={BOOK_CONSULTATION_HREF} className={LINK_CLASSES}>
        Book a consultation
      </Link>{' '}
      or{' '}
      <Link href="/contact" className={LINK_CLASSES}>
        contact us
      </Link>
      .
    </p>
  );
}
