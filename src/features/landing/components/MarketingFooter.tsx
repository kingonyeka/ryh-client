import Link from 'next/link';
import type { ComponentType } from 'react';

import {
  FacebookIcon,
  InstagramIcon,
  TikTokIcon,
  YouTubeIcon,
  type BrandIconProps,
} from '@/components/ui/icons';
import { Logo } from '@/components/ui/Logo';

import { FOOTER_BLURB, FOOTER_COLUMNS, SOCIAL_PROFILES, type SocialProfile } from '../constants';
import type { SocialLink } from '../site-content';

import { FooterWordmark } from './FooterWordmark';

const SOCIAL_ICONS: Record<SocialProfile, ComponentType<BrandIconProps>> = {
  tiktok: TikTokIcon,
  youtube: YouTubeIcon,
  instagram: InstagramIcon,
  facebook: FacebookIcon,
};

/** Footer of every public page (A1, 02–09, redrawn): brand, social icons, four link boxes and the wordmark. */
export function MarketingFooter({
  socials = SOCIAL_PROFILES,
}: {
  /** Linked where the admin app has the profile's address (loadSocialLinks). */
  socials?: readonly SocialLink[];
}) {
  const isAnyLinked = socials.some(({ href }) => href);

  return (
    <footer className="shrink-0 overflow-hidden bg-navy-950">
      <div className="mx-auto max-w-360 px-6 pt-12 pb-8 md:px-10 lg:px-20 lg:pt-12 lg:pb-10 3xl:max-w-400">
        <div className="grid gap-8 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-6">
          <div className="flex flex-col items-start">
            <Logo className="h-11" />
            <p className="mt-8 max-w-72 text-body-sm text-navy-300">{FOOTER_BLURB}</p>
            {/* Linked once the admin app has a profile's address; until then shown, not linked. */}
            <ul
              aria-label={isAnyLinked ? 'Social media' : 'Social media (coming soon)'}
              className="mt-7 flex gap-5 text-on-brand"
            >
              {socials.map(({ id, label, href }) => {
                const Icon = SOCIAL_ICONS[id];
                return (
                  <li key={id}>
                    {href ? (
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-sm hover:text-navy-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                      >
                        <Icon className="size-4.5" />
                        <span className="sr-only">{label} (opens in a new tab)</span>
                      </a>
                    ) : (
                      <>
                        <Icon className="size-4.5" />
                        <span className="sr-only">{label}</span>
                      </>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
          {/* Four equal boxes (user): two columns on phones and tablets, four from 1200px. */}
          <nav aria-label="Footer" className="grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-4">
            {FOOTER_COLUMNS.map(({ heading, links }) => (
              <div key={heading} className="min-w-0 rounded-lg bg-navy-975 p-4 md:p-5">
                <h2 className="text-label text-on-brand">{heading}</h2>
                <ul className="mt-4 flex flex-col gap-4 text-body-compact md:mt-5 md:gap-7">
                  {links.map(({ label, href }) => (
                    <li key={label}>
                      <Link
                        href={href}
                        className="rounded-sm text-navy-300 hover:text-on-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus xl:whitespace-nowrap"
                      >
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <div className="mt-16">
          <FooterWordmark />
        </div>
      </div>
    </footer>
  );
}
