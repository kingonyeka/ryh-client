import Link from 'next/link';

import { MessageIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

import { HELP_HREF } from '../constants';

/** "Help" on the navy header bar; goes to the contact page. */
export function HelpLink({ className }: { className?: string }) {
  return (
    <Link
      href={HELP_HREF}
      className={cn(
        'items-center gap-2 rounded-sm text-body-md font-semibold text-on-brand hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus',
        className,
      )}
    >
      <MessageIcon className="size-5" />
      Help
    </Link>
  );
}
