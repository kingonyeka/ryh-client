'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef, type ReactNode } from 'react';

import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { cn } from '@/lib/utils';

// Same motion as --animate-page-in in globals.css: a fade with a short rise.
const PAGE_IN_FRAMES: Keyframe[] = [
  { opacity: 0, translate: '0 0.5rem' },
  { opacity: 1, translate: '0 0' },
];
const PAGE_IN_TIMING: KeyframeAnimationOptions = { duration: 300, easing: 'ease-out' };

type PageEntranceProps = {
  children: ReactNode;
  className?: string;
};

/**
 * Wraps a layout's page area so every page fades and rises in (user: fluid motion on every
 * page). The first page uses the CSS animation, so it plays from the first paint. Later pages,
 * including steps inside a flow (/book/time → /book/details), replay it with the Web Animations
 * API instead of remounting, so nothing inside loses its state. Headers stay outside, still.
 */
export function PageEntrance({ children, className }: PageEntranceProps) {
  const pathname = usePathname();
  const prefersReducedMotion = usePrefersReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const shownPathname = useRef(pathname);

  useEffect(() => {
    if (shownPathname.current === pathname) return;
    shownPathname.current = pathname;
    const element = ref.current;
    if (prefersReducedMotion || typeof element?.animate !== 'function') return;
    element.animate(PAGE_IN_FRAMES, PAGE_IN_TIMING);
  }, [pathname, prefersReducedMotion]);

  return (
    <div ref={ref} className={cn('motion-safe:animate-page-in', className)}>
      {children}
    </div>
  );
}
