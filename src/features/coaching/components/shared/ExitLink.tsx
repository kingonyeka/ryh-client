'use client';

import { ButtonLink } from '@/components/ui/ButtonLink';
import { useBackTarget, type BackTarget } from '@/hooks/usePageHistory';
import { cn } from '@/lib/utils';

type ExitLinkProps = {
  /** Where to go when they opened this page directly: the page's parent. */
  fallback: BackTarget;
  /** "Exit", or "Save & exit" on a quiz. */
  label?: string;
  className?: string;
};

/** The way out of a full-screen page, back to where they came from (newest fixes). */
export function ExitLink({ fallback, label = 'Exit', className }: ExitLinkProps) {
  const back = useBackTarget(fallback);
  return (
    <ButtonLink
      href={back.href}
      variant="secondary"
      size="sm"
      aria-label={`${label} to ${back.label}`}
      className={cn('shrink-0', className)}
    >
      {label}
    </ButtonLink>
  );
}
