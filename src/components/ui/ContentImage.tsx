'use client';

import Image, { type ImageProps } from 'next/image';
import { useCallback, useState, useSyncExternalStore } from 'react';

import { cn } from '@/lib/utils';

import { Skeleton } from './Skeleton';

type ContentImageProps = Omit<ImageProps, 'placeholder'> & {
  /**
   * What shows while it loads: a blurred preview (photos imported from `src/assets`, whose blur
   * Next.js makes at build time) or the shimmering skeleton (cut-outs, where a blur looks muddy).
   * Defaults to the blur when the image has one.
   */
  preview?: 'blur' | 'skeleton';
  /** Shapes the skeleton (e.g. a radius); it fills the image's positioned parent. */
  skeletonClassName?: string;
};

const subscribeToNothing = () => () => undefined;

function hasBlur(src: ImageProps['src']) {
  return typeof src === 'object' && 'blurDataURL' in src && Boolean(src.blurDataURL);
}

/**
 * `next/image` with a loading state (user: no empty boxes while pictures load). The skeleton
 * version needs `fill` or an absolutely placed image, as it covers the image's parent. Without
 * JavaScript the image simply shows.
 */
export function ContentImage({
  alt,
  preview,
  skeletonClassName,
  className,
  onLoad,
  ...props
}: ContentImageProps) {
  const isSkeleton = (preview ?? (hasBlur(props.src) ? 'blur' : 'skeleton')) === 'skeleton';
  const [isLoaded, setIsLoaded] = useState(false);
  // Hide the image for its skeleton only once React runs here, so it never stays hidden.
  const isHydrated = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );

  // An image already in the cache may finish before React listens for its load event.
  const imageRef = useCallback((image: HTMLImageElement | null) => {
    if (image?.complete && image.naturalWidth > 0) setIsLoaded(true);
  }, []);

  if (!isSkeleton) {
    return <Image {...props} alt={alt} placeholder="blur" className={className} onLoad={onLoad} />;
  }

  const isPending = isHydrated && !isLoaded;

  return (
    <>
      {isPending && <Skeleton className={cn('absolute inset-0 rounded-none', skeletonClassName)} />}
      <Image
        {...props}
        alt={alt}
        ref={imageRef}
        onLoad={(event) => {
          setIsLoaded(true);
          onLoad?.(event);
        }}
        data-loading={isPending || undefined}
        className={cn(
          'motion-safe:transition-opacity motion-safe:duration-300',
          isPending && 'opacity-0',
          className,
        )}
      />
    </>
  );
}
