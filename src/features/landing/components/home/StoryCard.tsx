import Image from 'next/image';

import type { MemberStory } from '../../types';

/** One member story: before/after photo, their words, name and role. */
export function StoryCard({ story }: { story: MemberStory }) {
  return (
    <figure className="flex h-full flex-col overflow-hidden rounded-xl border border-border bg-background">
      <div className="relative h-60 shrink-0">
        <Image
          placeholder="blur"
          src={story.image.src}
          alt={story.image.alt}
          fill
          sizes="(min-width: 75rem) 26rem, (min-width: 48rem) 50vw, 100vw"
          // Anchored to the top so faces stay in frame at every card width.
          className="object-cover object-top"
        />
      </div>
      <div className="flex-1 p-7">
        <blockquote className="text-body-md text-action-text">
          <p>&ldquo;{story.quote}&rdquo;</p>
        </blockquote>
        <figcaption className="mt-4">
          <p className="text-label text-foreground">{story.name}</p>
          <p className="mt-1 text-caption text-muted">{story.role}</p>
        </figcaption>
      </div>
    </figure>
  );
}
