import Image from 'next/image';
import type { ReactNode } from 'react';

import brandMark from '@/assets/portal/brand-mark.png';

type PlayerBarProps = {
  /** "Week 3 live class" */
  title: string;
  /** The program. */
  subtitle: string;
  /** "Help", "Save & exit", "Close"… */
  action: ReactNode;
};

/** The bar over the full-screen coaching pages (MT·05, MT·07, MT·10, the replay). */
export function PlayerBar({ title, subtitle, action }: PlayerBarProps) {
  return (
    <header className="flex min-h-19 items-center gap-4 bg-brand px-4 py-3 md:px-8">
      <Image src={brandMark} alt="" className="hidden size-9 md:block" />
      <div className="min-w-0 flex-1 md:border-l md:border-on-brand/20 md:pl-4">
        <p className="truncate text-body font-bold text-on-brand">{title}</p>
        <p className="truncate text-caption text-on-brand-muted">{subtitle}</p>
      </div>
      {action}
    </header>
  );
}
