import type { ReactNode } from 'react';

import { Logo } from '@/components/ui/Logo';

type HeaderBarProps = {
  /** Centred on the bar (desktop and tablet). */
  centre?: ReactNode;
  /** Right-hand actions. */
  end?: ReactNode;
};

/**
 * The navy bar shared by the checkout headers: logo on the left, an optional centre and right
 * side. The mobile frames show the logo only, so each slot decides when it appears. It stays pinned
 * while the page scrolls, like the site and portal headers, so toasts sit just under it (user).
 */
export function HeaderBar({ centre, end }: HeaderBarProps) {
  return (
    <header className="sticky top-0 z-30 grid h-18 shrink-0 grid-cols-[1fr_auto_1fr] items-center gap-4 bg-brand px-6 md:px-8 lg:px-page">
      <Logo className="h-8 md:h-10" />
      <div className="flex justify-center">{centre}</div>
      <div className="flex items-center justify-end gap-6">{end}</div>
    </header>
  );
}
