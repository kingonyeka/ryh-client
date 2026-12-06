import Link from 'next/link';
import type { ComponentType } from 'react';

import {
  FacebookIcon,
  InstagramIcon,
  SpotifyIcon,
  TikTokIcon,
  XLogoIcon,
  YouTubeIcon,
  type BrandIconProps,
} from '@/components/ui/icons';
import { Logo } from '@/components/ui/Logo';

import { FOOTER_BLURB, FOOTER_COLUMNS, SOCIAL_PROFILES, type SocialProfile } from '../constants';

import { FooterWordmark } from './FooterWordmark';

const SOCIAL_ICONS: Record<SocialProfile, ComponentType<BrandIconProps>> = {
  tiktok: TikTokIcon,
  youtube: YouTubeIcon,
  spotify: SpotifyIcon,
  instagram: InstagramIcon,
  facebook: FacebookIcon,
  x: XLogoIcon,
};

/** Footer of every public page (A1, 02–09): brand, social icons, link columns and the wordmark. */
export function MarketingFooter() {
  return (
    <footer className="shrink-0 overflow-hidden bg-navy-950">
      <div className="mx-auto max-w-360 px-6 pt-16 pb-8 md:px-10 lg:px-20 lg:pt-20 lg:pb-10">
        <div className="flex flex-col gap-12 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex flex-col items-start">
            <Logo className="h-12" />
            <p className="mt-9 max-w-66 text-body-compact text-navy-300">{FOOTER_BLURB}</p>
            {/* Shown but not linked until the profile URLs arrive (TODO(content) in constants). */}
            <ul aria-label="Social media (coming soon)" className="mt-4 flex gap-6 text-on-brand">
              {SOCIAL_PROFILES.map(({ id, label }) => {
                const Icon = SOCIAL_ICONS[id];
                return (
                  <li key={id}>
                    <Icon />
                    <span className="sr-only">{label}</span>
                  </li>
                );
              })}
            </ul>
          </div>
          <nav
            aria-label="Footer"
            className="grid grid-cols-2 gap-x-8 gap-y-10 md:grid-cols-4 lg:flex lg:gap-x-10 xl:gap-x-16"
          >
            {FOOTER_COLUMNS.map(({ heading, links }) => (
              <div key={heading}>
                <h2 className="text-label text-on-brand">{heading}</h2>
                <ul className="mt-3 flex flex-col gap-3 text-body-compact">
                  {links.map(({ label, href }) => (
                    <li key={label}>
                      <Link
                        href={href}
                        className="rounded-sm text-navy-300 hover:text-on-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus lg:whitespace-nowrap"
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
