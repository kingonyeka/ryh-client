import type { ComponentType } from 'react';

import { BarChartIcon, BrainIcon, UsersIcon, type IconProps } from '@/components/ui/icons';

import { ABOUT_VALUES } from '../../content/about';
import { SectionHeader } from '../shared/SectionHeader';

import { InfoCardIcon } from './InfoCardIcon';

const TITLE_ID = 'values-title';

const ICONS: Record<(typeof ABOUT_VALUES.cards)[number]['id'], ComponentType<IconProps>> = {
  explain: BrainIcon,
  people: UsersIcon,
  'small-steps': BarChartIcon,
};

/** "Three things guide everything we do.": the three values as cards. */
export function ValuesSection() {
  return (
    <section aria-labelledby={TITLE_ID} className="bg-background">
      <div className="mx-auto max-w-360 px-6 py-16 md:px-10 md:py-20 lg:px-20 lg:py-24 3xl:max-w-400">
        <SectionHeader
          eyebrow={ABOUT_VALUES.eyebrow}
          title={ABOUT_VALUES.title}
          titleId={TITLE_ID}
          className="max-w-190"
        />
        <ul className="mt-10 grid gap-6 lg:grid-cols-3">
          {ABOUT_VALUES.cards.map((card) => (
            <li key={card.id} data-reveal className="rounded-2xl bg-surface p-8">
              <span className="flex size-14 items-center justify-center rounded-xl bg-background">
                <InfoCardIcon icon={ICONS[card.id]} />
              </span>
              <h3 className="mt-4 text-h1-mobile text-foreground">{card.title}</h3>
              <p className="mt-4 text-body-md text-muted">{card.description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
