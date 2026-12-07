import Image from 'next/image';

import { SpinnerIcon } from './icons';

const LOGO = { src: '/brand/reclaim-logo-dark.png', width: 574, height: 144 } as const;

/** Shown while a page loads (each route group's loading.tsx): the logo and a spinner. */
export function PageLoader() {
  return (
    <div
      role="status"
      className="flex min-h-96 flex-1 flex-col items-center justify-center gap-6 px-6 py-16"
    >
      <Image
        src={LOGO.src}
        alt=""
        width={LOGO.width}
        height={LOGO.height}
        className="h-10 w-auto"
      />
      <SpinnerIcon className="size-6 text-primary" />
      <span className="sr-only">Loading…</span>
    </div>
  );
}
