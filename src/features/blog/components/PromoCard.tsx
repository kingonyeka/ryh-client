import Image, { type StaticImageData } from 'next/image';
import type { MouseEventHandler, Ref } from 'react';

import { ButtonLink } from '@/components/ui/ButtonLink';
import { ContentImage } from '@/components/ui/ContentImage';
import { PriceText } from '@/features/checkout';
import { cn } from '@/lib/utils';

import { PROMOS } from '../content';

import type { AdImage } from '../ad-media';

export type PromoLayout = 'side' | 'inline' | 'grid';

export type PromoCardProps = {
  layout: PromoLayout;
  /** "Advert" and "Paid partner" are outlined; "Related course" is an orange caption. */
  label: { text: string; tone: 'outline' | 'accent' };
  title: string;
  text?: string | undefined;
  meta?: string | undefined;
  /** Copy with `{price}` keys, filled in by PriceText. */
  price?: string | undefined;
  image?: { src: StaticImageData; alt: string } | (AdImage & { alt: string }) | null;
  action: {
    label: string;
    href: string;
    /** A partner's site: a new tab, marked sponsored so search engines don't follow it. */
    isSponsored?: boolean;
    onClick?: MouseEventHandler<HTMLAnchorElement>;
  };
  ref?: Ref<HTMLElement>;
  className?: string;
};

const LAYOUT = {
  side: {
    card: 'flex flex-col rounded-sm border border-border bg-background',
    image: 'aspect-26/15',
    body: 'flex flex-1 flex-col p-4',
    sizes: '(min-width: 75rem) 16.25rem, (min-width: 48rem) 39rem, 100vw',
  },
  inline: {
    card: 'flex flex-col rounded-sm bg-accent-subtle sm:flex-row',
    image: 'aspect-26/15 sm:aspect-auto sm:w-1/3 sm:shrink-0',
    body: 'flex flex-1 flex-col p-4 sm:p-6',
    sizes: '(min-width: 40rem) 14rem, 100vw',
  },
  grid: {
    card: 'flex h-full flex-col rounded-sm border border-border bg-background',
    image: 'aspect-27/20',
    body: 'flex flex-1 flex-col p-5',
    sizes: '(min-width: 75rem) 30vw, (min-width: 48rem) 50vw, 100vw',
  },
} as const;

function PromoImage({
  image,
  sizes,
  className,
}: {
  image: NonNullable<PromoCardProps['image']>;
  sizes: string;
  className: string;
}) {
  const classes = 'object-cover';
  return (
    <div className={cn('relative overflow-hidden bg-surface', className)}>
      {'isOptimized' in image ? (
        image.isOptimized ? (
          <ContentImage
            src={image.src}
            alt={image.alt}
            fill
            sizes={sizes}
            preview="skeleton"
            className={classes}
          />
        ) : (
          // Uploaded through the API, whose host can't be listed for the optimiser ahead of time.
          <ContentImage
            src={image.src}
            alt={image.alt}
            fill
            unoptimized
            preview="skeleton"
            className={classes}
          />
        )
      ) : (
        <Image
          src={image.src}
          alt={image.alt}
          fill
          sizes={sizes}
          placeholder="blur"
          className={classes}
        />
      )}
    </div>
  );
}

/**
 * BL4·01–03's promo cards: a partner's ad, the post's related course, or our own programs. The
 * button is the one link; a partner's opens in a new tab.
 */
export function PromoCard({
  layout,
  label,
  title,
  text,
  meta,
  price,
  image,
  action,
  ref,
  className,
}: PromoCardProps) {
  const styles = LAYOUT[layout];
  const isWide = layout === 'side';

  return (
    <aside
      ref={ref}
      aria-label={label.text}
      className={cn('overflow-hidden', styles.card, className)}
    >
      {image && (
        <PromoImage
          image={image}
          sizes={styles.sizes}
          className={cn(styles.image, layout !== 'inline' && 'border-b border-border')}
        />
      )}
      <div className={styles.body}>
        <p
          className={cn(
            'self-start text-eyebrow uppercase',
            label.tone === 'outline'
              ? 'rounded-xs border border-border px-1.5 py-0.5 text-muted'
              : 'text-action-text',
          )}
        >
          {label.text}
        </p>
        <h3
          className={cn(
            'mt-3 text-foreground',
            layout === 'side' ? 'text-body-md font-semibold' : 'text-title font-semibold',
          )}
        >
          {title}
        </h3>
        {text && <p className="mt-2 text-body-compact text-muted">{text}</p>}
        {meta && <p className="mt-2 text-caption text-muted">{meta}</p>}
        <div
          className={cn(
            'mt-4 flex gap-4',
            isWide ? 'flex-col' : 'flex-wrap items-center',
            layout === 'grid' && 'mt-auto pt-4',
          )}
        >
          {price && (
            <p className={cn('font-bold text-foreground', isWide ? 'text-h2' : 'text-title')}>
              <PriceText text={price} />
            </p>
          )}
          <ButtonLink
            href={action.href}
            size="sm"
            variant={layout === 'grid' ? 'secondary' : 'primary'}
            isFullWidth={isWide}
            onClick={action.onClick}
            {...(action.isSponsored && { target: '_blank', rel: 'sponsored noopener noreferrer' })}
            className="text-body-compact"
          >
            {action.label}
            {action.isSponsored && <span className="sr-only"> {PROMOS.newTab}</span>}
          </ButtonLink>
        </div>
      </div>
    </aside>
  );
}
