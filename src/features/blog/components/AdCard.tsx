'use client';

import { adHref, adImage } from '../ad-media';
import { sendAdClick } from '../api';
import { PROMOS } from '../content';
import { useAdImpression } from '../hooks/useAdImpression';

import type { Ad } from '../schemas';

import { PromoCard, type PromoLayout } from './PromoCard';

type AdCardProps = { ad: Ad; layout: PromoLayout; className?: string };

/**
 * A partner's paid spot (Blog adverts): picture, label, headline and a link to their site. One
 * view is counted once it's half on screen, and each click as the link opens.
 */
export function AdCard({ ad, layout, className }: AdCardProps) {
  const ref = useAdImpression<HTMLElement>(ad.id);
  const href = adHref(ad.linkUrl);
  if (!href || !ad.headline) return null;
  const image = adImage(ad.imageUrl);

  return (
    <PromoCard
      ref={ref}
      layout={layout}
      label={{ text: layout === 'grid' ? PROMOS.partner : PROMOS.advert, tone: 'outline' }}
      title={ad.headline}
      // The picture tells the same story as the headline unless the team described it.
      image={image && { ...image, alt: ad.imageAlt ?? '' }}
      action={{
        label: PROMOS.learnMore,
        href,
        isSponsored: true,
        onClick: () => void sendAdClick(ad.id),
      }}
      className={className}
    />
  );
}
