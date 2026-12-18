import programPhoto from '@/assets/portal/metabolic-reset.jpg';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { ContentImage } from '@/components/ui/ContentImage';
import { PlayIcon } from '@/components/ui/icons';

import { LEARN_HREFS } from '../learn-links';
import { TILE_CLASSES } from './CourseTile';

type ProgramTileProps = {
  title: string;
  /** "12 weeks · live classes with Dr. Dieter" */
  meta: string;
  price: string | undefined;
};

/** L·A1's first card: the 12-week program, for people who aren't in it. */
export function ProgramTile({ title, meta, price }: ProgramTileProps) {
  return (
    <li className={TILE_CLASSES}>
      <div className="relative h-42 shrink-0 overflow-hidden">
        <ContentImage
          src={programPhoto}
          alt=""
          fill
          sizes="(min-width: 1200px) 300px, (min-width: 768px) 50vw, 100vw"
          className="object-cover"
        />
        <span
          aria-hidden="true"
          className="absolute top-1/2 left-1/2 flex size-11 -translate-1/2 items-center justify-center rounded-full bg-background text-primary"
        >
          <PlayIcon className="size-4" fill="currentColor" />
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-overline text-accent uppercase">Program + live coaching</p>
        <h3 className="mt-2 text-title text-heading">{title}</h3>
        <p className="mt-1 text-caption text-muted">{meta}</p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-5">
          <p className="text-h2 text-heading">{price}</p>
          {/* Learn's coaching tab: what a week looks like, and how to join (CE·01). */}
          <ButtonLink
            href={LEARN_HREFS.coaching}
            variant="secondary"
            size="sm"
            aria-label={`View program: ${title}`}
          >
            View program
          </ButtonLink>
        </div>
      </div>
    </li>
  );
}
