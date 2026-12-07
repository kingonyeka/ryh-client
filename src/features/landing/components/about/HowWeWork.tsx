import type { ComponentType } from 'react';

import {
  ClipboardPulseIcon,
  ShieldIcon,
  StethoscopeIcon,
  UsersIcon,
  type IconProps,
} from '@/components/ui/icons';

import { ABOUT_HOW_WE_WORK } from '../../content/about';
import { SectionHeader } from '../shared/SectionHeader';

import { InfoCardIcon } from './InfoCardIcon';

const TITLE_ID = 'how-we-work-title';

type CardId = (typeof ABOUT_HOW_WE_WORK.cards)[number]['id'];

const ICONS: Record<CardId, { icon: ComponentType<IconProps>; isAccent: boolean }> = {
  'physician-led': { icon: StethoscopeIcon, isAccent: false },
  'evidence-based': { icon: ClipboardPulseIcon, isAccent: false },
  education: { icon: ShieldIcon, isAccent: true },
  'small-groups': { icon: UsersIcon, isAccent: true },
};

/** "Safe, private and led by a doctor.": four short promises. */
export function HowWeWork() {
  return (
    <section aria-labelledby={TITLE_ID} className="bg-background">
      <div className="mx-auto max-w-360 px-6 py-16 md:px-10 md:py-20 lg:px-20 lg:py-24 3xl:max-w-400">
        <SectionHeader
          eyebrow={ABOUT_HOW_WE_WORK.eyebrow}
          title={ABOUT_HOW_WE_WORK.title}
          titleId={TITLE_ID}
        />
        <ul className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {ABOUT_HOW_WE_WORK.cards.map((card) => (
            <li
              key={card.id}
              data-reveal
              className="relative overflow-hidden rounded-xl border border-border p-6"
            >
              {/* An orange accent that draws across the top as the card arrives. */}
              <span
                aria-hidden="true"
                data-draw
                className="absolute inset-x-0 top-0 h-1 bg-primary"
              />
              <InfoCardIcon icon={ICONS[card.id].icon} isAccent={ICONS[card.id].isAccent} />
              <h3 className="mt-5 text-body-md font-bold text-foreground">{card.title}</h3>
              <p className="mt-2 text-body-compact text-muted">{card.description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
