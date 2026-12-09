import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

/** A keyboard key drawn inline, e.g. "Press [Enter] to continue". */
export function Keycap({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <kbd
      className={cn(
        'inline-flex h-6 items-center rounded-md border border-slate-300 bg-background px-2 font-sans text-caption font-medium text-heading',
        className,
      )}
    >
      {children}
    </kbd>
  );
}
