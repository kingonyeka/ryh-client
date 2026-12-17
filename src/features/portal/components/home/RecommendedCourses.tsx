'use client';

import { ButtonLink } from '@/components/ui/ButtonLink';
import { ContentImage } from '@/components/ui/ContentImage';
import { CheckIcon, StarIcon } from '@/components/ui/icons';
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';
import { useLatestAssessment } from '@/features/assessment';
import { useCredits, useDisplayCurrency, useProducts } from '@/features/checkout';
import { PROGRAM_SLUG, useProgram } from '@/features/enrollment';
import { tourTarget } from '@/features/tour';
import { cn } from '@/lib/utils';

import { PORTAL_ACTIONS } from '../../constants';
import { recommendedCards, type RecommendedCard } from '../../recommended';

const TITLE_ID = 'recommended-title';
const CARD_COUNT = 3;
const CARD_CLASSES =
  'flex flex-col overflow-hidden rounded-lg border border-border bg-background min-w-0';

function CourseOffer({ card }: { card: RecommendedCard }) {
  const { slug, title, badge, isMatch, photo, photoAlt, meta, price, credit, action, href } = card;

  return (
    <li {...(slug === PROGRAM_SLUG && tourTarget('program-card'))} className={CARD_CLASSES}>
      <div className="relative h-40">
        <ContentImage
          src={photo}
          alt={photoAlt}
          fill
          sizes="(min-width: 1200px) 411px, 100vw"
          className="object-cover object-[75%_30%]"
        />
        <p
          className={cn(
            'absolute top-4 left-4 flex items-center gap-1 rounded-md px-3 py-1 text-caption font-semibold',
            isMatch ? 'bg-accent text-on-primary' : 'bg-background text-heading',
          )}
        >
          {isMatch && <StarIcon isFilled className="size-4" />}
          {isMatch ? 'Matches your profile' : badge}
        </p>
      </div>
      <div className="flex flex-1 flex-col p-5 md:p-6">
        <h3 className="text-h1-mobile text-heading">{title}</h3>
        <p className="mt-2 text-body text-muted">{meta}</p>
        {price && (
          <p className="mt-3 flex flex-wrap items-baseline gap-x-2 text-heading">
            <span className="text-h2">{price.amount}</span>
            <span className="text-caption font-semibold text-muted">{price.note}</span>
          </p>
        )}
        {credit && (
          <p
            className={cn(
              'mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-caption font-semibold',
              credit.isTheirs ? 'bg-success-50 text-success-800' : 'bg-surface text-muted',
            )}
          >
            <CheckIcon className="size-4" />
            {credit.text}
          </p>
        )}
        <div className="mt-auto pt-3">
          <ButtonLink
            href={href}
            size="md"
            variant={isMatch ? 'primary' : 'secondary'}
            isFullWidth
            aria-label={`${action}: ${title}`}
          >
            {action}
          </ButtonLink>
        </div>
      </div>
    </li>
  );
}

function OffersSkeleton() {
  return (
    <SkeletonGroup label="Loading courses" className="mt-6 grid gap-6 lg:grid-cols-3">
      {Array.from({ length: CARD_COUNT }, (_, index) => (
        <div key={index} className={CARD_CLASSES}>
          <Skeleton className="h-40 rounded-none" />
          <div className="p-5 md:p-6">
            <Skeleton className="h-8 w-4/5" />
            <Skeleton className="mt-3 h-4 w-3/5 rounded-sm" />
            <Skeleton className="mt-4 h-8 w-1/3" />
            <Skeleton className="mt-4 h-9 w-full" />
            <Skeleton className="mt-3 h-12 w-full" />
          </div>
        </div>
      ))}
    </SkeletonGroup>
  );
}

/** D·03: the program and the courses, with the one the member's profile points to. */
export function RecommendedCourses() {
  const products = useProducts();
  const currency = useDisplayCurrency();
  const credits = useCredits();
  const assessment = useLatestAssessment();
  const program = useProgram();
  const profile = assessment.data?.profile;

  // Nothing to offer without prices: the link to every course is still in the header's reach.
  if (products.isLoadingError) return null;
  // The match and the credit change how a card looks, so the cards wait for them too.
  const isLoading = products.isPending || credits.isPending || assessment.isPending;
  const cards = isLoading
    ? []
    : recommendedCards({
        products: products.data,
        credits: credits.data,
        profile,
        maxPeople: program.data?.maxPeople,
        currency,
      });
  if (!isLoading && cards.length === 0) return null;

  return (
    <section aria-labelledby={TITLE_ID} className="mt-8">
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
        <div>
          <p className="text-overline text-accent uppercase">Recommended for you</p>
          <h2 id={TITLE_ID} className="mt-1 text-h3 text-heading md:text-h2">
            {profile ? 'Courses that match your profile' : 'Courses and coaching'}
          </h2>
        </div>
        <ButtonLink
          href={PORTAL_ACTIONS.courses}
          variant="tertiary"
          size="md"
          className="-ml-4 md:ml-0 md:px-5"
        >
          Browse all courses
        </ButtonLink>
      </div>
      {isLoading ? (
        <OffersSkeleton />
      ) : (
        <ul className="mt-6 grid gap-6 lg:grid-cols-3">
          {cards.map((card) => (
            <CourseOffer key={card.slug} card={card} />
          ))}
        </ul>
      )}
    </section>
  );
}
