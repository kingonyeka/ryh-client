import Image from 'next/image';
import Link from 'next/link';

import { cn } from '@/lib/utils';

// Intrinsic sizes of the 1× exports in public/brand (swap for an SVG when available).
const LOGO_FILES = {
  light: { src: '/brand/reclaim-logo.png', width: 184, height: 51 },
  dark: { src: '/brand/reclaim-logo-dark.png', width: 478, height: 120 },
} as const;

export type LogoProps = {
  /** `light` (white wordmark) for dark backgrounds, `dark` (navy wordmark) for light ones. */
  variant?: keyof typeof LOGO_FILES;
  /** Set the rendered height (e.g. `h-12`); width follows the aspect ratio. */
  className?: string;
};

/** The Reclaim wordmark. Links home. */
export function Logo({ variant = 'light', className }: LogoProps) {
  const { src, width, height } = LOGO_FILES[variant];

  return (
    <Link
      href="/"
      className="inline-flex shrink-0 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus"
    >
      <Image
        src={src}
        alt="Reclaim Your Health"
        width={width}
        height={height}
        priority
        className={cn('h-12 w-auto', className)}
      />
    </Link>
  );
}
