import Link from 'next/link';

import { cn } from '@/lib/utils';

import { ArrowLeftIcon } from './icons';

type BackLinkProps = {
  href: string;
  /** Where it goes: "Home", "Learn". Read as "Back to Home". */
  label: string;
  className?: string;
};

/** The outlined "← Home" link at the top of an inner page. */
export function BackLink({ href, label, className }: BackLinkProps) {
  return (
    <Link
      href={href}
      aria-label={label === 'Back' ? undefined : `Back to ${label}`}
      className={cn(
        'inline-flex h-9 press items-center gap-2 rounded-md border border-border bg-background px-3 text-body font-semibold text-heading hover:bg-action-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus print:hidden',
        className,
      )}
    >
      <ArrowLeftIcon className="size-5" />
      {label}
    </Link>
  );
}
