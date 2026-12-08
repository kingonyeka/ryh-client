import Image from 'next/image';

import { ComingSoonButton } from '@/components/ui/ComingSoonButton';
import { PlayIcon } from '@/components/ui/icons';

import { WATCH_FREE } from '../../content/courses';
import { SectionHeader } from '../shared/SectionHeader';

const TITLE_ID = 'watch-free-title';

/** "Watch first, free.": the free video, before buying anything. */
export function WatchFree() {
  return (
    <section aria-labelledby={TITLE_ID} className="bg-surface">
      <div className="mx-auto flex max-w-360 flex-col gap-10 px-6 py-16 md:px-10 md:py-20 lg:flex-row lg:items-center lg:px-20 lg:py-20 3xl:max-w-400">
        <div
          data-reveal
          className="relative aspect-31/16 w-full shrink-0 overflow-hidden rounded-xl lg:w-155"
        >
          <Image
            placeholder="blur"
            src={WATCH_FREE.image.src}
            alt={WATCH_FREE.image.alt}
            fill
            sizes="(min-width: 75rem) 39rem, 100vw"
            className="object-cover"
          />
          <ComingSoonButton className="absolute inset-0 m-auto size-16 rounded-full px-0">
            <PlayIcon className="size-6" />
            <span className="sr-only">{WATCH_FREE.playLabel}</span>
          </ComingSoonButton>
        </div>
        <div data-reveal>
          <SectionHeader
            eyebrow={WATCH_FREE.eyebrow}
            title={WATCH_FREE.title}
            intro={WATCH_FREE.description}
            titleId={TITLE_ID}
            className="max-w-140"
          />
          <ComingSoonButton className="mt-4 h-14 w-46 text-label">
            {WATCH_FREE.cta}
          </ComingSoonButton>
        </div>
      </div>
    </section>
  );
}
