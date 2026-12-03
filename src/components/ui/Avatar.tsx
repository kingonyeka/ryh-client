import Image from 'next/image';

import { cn } from '@/lib/utils';

const LOCAL_PREVIEW_PREFIX = 'blob:';

type AvatarProps = {
  fullName: string;
  /** The member's photo; without one, the first letter of their name is shown. */
  src?: string | null;
  /** Rendered width for the photo, so the browser fetches the right size (next/image `sizes`). */
  sizes?: string;
  className?: string;
};

/**
 * The member's photo or initial in a circle. Decorative: the name is shown or announced next to
 * it, so the photo has empty alt text.
 */
export function Avatar({ fullName, src, sizes = '32px', className }: AvatarProps) {
  const initial = fullName.trim().charAt(0).toUpperCase();

  return (
    <span
      aria-hidden="true"
      className={cn(
        'relative flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-avatar text-label font-bold text-on-avatar',
        className,
      )}
    >
      {src ? (
        <Image
          src={src}
          alt=""
          fill
          sizes={sizes}
          // A local preview (blob: URL) can't go through the image optimiser.
          unoptimized={src.startsWith(LOCAL_PREVIEW_PREFIX)}
          className="object-cover"
        />
      ) : (
        initial || '?'
      )}
    </span>
  );
}
