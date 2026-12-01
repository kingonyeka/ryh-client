import Image from 'next/image';
import Link from 'next/link';

import { cn } from '@/lib/utils';

// Intrinsic size of public/brand/reclaim-logo.png (1× export; swap for an SVG when available).
const LOGO_WIDTH = 184;
const LOGO_HEIGHT = 51;

export type LogoProps = {
  /** Set the rendered height (e.g. `h-12`); width follows the aspect ratio. */
  className?: string;
};

/** White-on-transparent wordmark for dark backgrounds. Links home. */
export function Logo({ className }: LogoProps) {
  return (
    <Link
      href="/"
      className="inline-flex rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-500"
    >
      <Image
        src="/brand/reclaim-logo.png"
        alt="Reclaim Your Health"
        width={LOGO_WIDTH}
        height={LOGO_HEIGHT}
        priority
        className={cn('h-12 w-auto', className)}
      />
    </Link>
  );
}
