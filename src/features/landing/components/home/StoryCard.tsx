import Image from 'next/image';

import type { MemberStory } from '../../types';

/**
 * One member story (redrawn, "Member stories — card grids"): before/after photo, their words in a
 * white box that grows to the card's height (so names line up across a row), then name and role.
 */
export function StoryCard({ story }: { story: MemberStory }) {
  return (
    <figure className="flex h-full flex-col overflow-hidden rounded-2xl bg-surface">
      {/* 200px tall on phones and tablets, 236px with three in a row, 200px again with four. */}
      <div className="relative h-50 shrink-0 lg:h-59 3xl:h-50">
        <Image
          placeholder="blur"
          src={story.image.src}
          alt={story.image.alt}
          fill
          sizes="(min-width: 100rem) 22rem, (min-width: 75rem) 26rem, (min-width: 48rem) 50vw, 100vw"
          // Anchored to the top so faces stay in frame at every card width.
          className="object-cover object-top"
        />
      </div>
      <div className="flex flex-1 flex-col px-4 pt-4 pb-5">
        {/* 100px tall with the words centred, as drawn: two lines get roomy padding, three tight. */}
        <blockquote className="flex min-h-25 flex-1 items-center rounded-xl bg-background px-3 py-3 shadow-low">
          <p className="text-title text-heading">&ldquo;{story.quote}&rdquo;</p>
        </blockquote>
        <figcaption className="mt-4 px-3">
          <p className="text-label text-heading">{story.name}</p>
          <p className="text-caption text-muted">{story.role}</p>
        </figcaption>
      </div>
    </figure>
  );
}
