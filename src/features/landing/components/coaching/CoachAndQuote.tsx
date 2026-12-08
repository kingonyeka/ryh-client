import Image from 'next/image';

import coachImage from '@/assets/marketing/about/dr-dieter.jpg';
import { StarRating } from '@/components/ui/StarRating';

import { COACHING_COACH, COACHING_QUOTE } from '../../content/coaching';

/** The coach beside a member's words. */
export function CoachAndQuote() {
  return (
    <section aria-label="Your coach and a member's story" className="bg-background">
      <div className="mx-auto grid max-w-360 gap-6 px-6 py-16 md:px-10 md:py-20 lg:grid-cols-2 lg:px-20 lg:pt-30 lg:pb-30 3xl:max-w-400">
        <div
          data-reveal
          className="flex flex-col gap-6 rounded-2xl border border-border p-7 md:flex-row md:items-center"
        >
          <div className="relative aspect-5/6 w-full max-w-50 shrink-0 overflow-hidden rounded-xl">
            <Image
              placeholder="blur"
              src={coachImage}
              alt={COACHING_COACH.imageAlt}
              fill
              sizes="12.5rem"
              className="object-cover object-top"
            />
          </div>
          <div>
            <p className="text-eyebrow text-primary uppercase">{COACHING_COACH.eyebrow}</p>
            <h2 className="mt-3 text-h2 text-action-text">{COACHING_COACH.name}</h2>
            <p className="mt-3 text-body-compact text-muted">{COACHING_COACH.description}</p>
          </div>
        </div>

        <figure data-reveal className="rounded-2xl bg-brand-deep p-7">
          <StarRating
            rating={COACHING_QUOTE.rating}
            isOutlined
            starClassName="size-5"
            className="gap-0 text-primary"
          />
          <blockquote className="mt-5 text-subheading text-on-brand">
            <p>&ldquo;{COACHING_QUOTE.quote}&rdquo;</p>
          </blockquote>
          <figcaption className="mt-4 text-body-compact text-on-brand-muted">
            {COACHING_QUOTE.attribution}
          </figcaption>
          <p className="mt-4 text-body-compact text-navy-300">{COACHING_QUOTE.disclaimer}</p>
        </figure>
      </div>
    </section>
  );
}
