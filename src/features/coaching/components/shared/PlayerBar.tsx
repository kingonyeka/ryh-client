import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';

import brandMark from '@/assets/portal/brand-mark.png';

export const HOME_HREF = '/home';

/** The logo, as a way home (newest fixes: "should lead to home"). */
export function HomeLogo({ className }: { className?: string }) {
  return (
    <Link
      href={HOME_HREF}
      aria-label="Home"
      className="hidden shrink-0 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus md:block"
    >
      <Image src={brandMark} alt="" className={className ?? 'size-9'} />
    </Link>
  );
}

type PlayerBarProps = {
  /** "Week 3 live class" */
  title: string;
  /** The program. */
  subtitle: string;
  /** "Help", "Save & exit", "Exit"… */
  action: ReactNode;
};

/** The bar over the full-screen coaching pages (MT·05, MT·07, MT·10, the replay). */
export function PlayerBar({ title, subtitle, action }: PlayerBarProps) {
  return (
    <header className="flex min-h-19 items-center gap-4 bg-brand px-4 py-3 md:px-8">
      <HomeLogo />
      <div className="min-w-0 flex-1 md:border-l md:border-on-brand/20 md:pl-4">
        <p className="truncate text-body font-bold text-on-brand">{title}</p>
        <p className="truncate text-caption text-on-brand-muted">{subtitle}</p>
      </div>
      {action}
    </header>
  );
}
