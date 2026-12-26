import { ContentImage } from '@/components/ui/ContentImage';
import { cn } from '@/lib/utils';

import { coverSrc } from '../cover-image';

type PostCoverProps = {
  url: string | null | undefined;
  /** Shown on the panel when there's no cover the app can load. */
  category: string;
  /** next/image `sizes` for the slot. */
  sizes: string;
  /** The slot's shape: an aspect ratio or a height. */
  className?: string;
  isPriority?: boolean;
};

/**
 * A post's cover, filling its slot. Covers are decorative: the title sits right next to them and
 * the public API sends no alt text yet. Without a cover the slot is a navy panel with the topic.
 */
export function PostCover({ url, category, sizes, className, isPriority = false }: PostCoverProps) {
  const src = coverSrc(url);

  return (
    <div className={cn('relative overflow-hidden rounded-sm bg-brand', className)}>
      {src ? (
        <ContentImage
          src={src}
          alt=""
          fill
          sizes={sizes}
          preview="skeleton"
          priority={isPriority}
          className="object-cover"
        />
      ) : (
        <div aria-hidden="true" className="flex h-full items-end p-6">
          <span className="text-h3 text-on-brand">{category}</span>
        </div>
      )}
    </div>
  );
}
