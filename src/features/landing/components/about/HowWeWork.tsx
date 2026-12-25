import type { ComponentType } from 'react';

import {
  ShieldIcon,
  SparkleIcon,
  StethoscopeIcon,
  UsersIcon,
  type IconProps,
} from '@/components/ui/icons';

import { ABOUT_HOW_WE_WORK } from '../../content/about';
import { SectionHeader } from '../shared/SectionHeader';

import { InfoCardIcon } from './InfoCardIcon';

const TITLE_ID = 'how-we-work-title';

type CardId = (typeof ABOUT_HOW_WE_WORK.cards)[number]['id'];

// All four in orange, as redrawn (new fixes, 2026-12-24).
const ICONS: Record<CardId, ComponentType<IconProps>> = {
  'physician-led': StethoscopeIcon,
  'evidence-based': SparkleIcon,
  education: ShieldIcon,
  'small-groups': UsersIcon,
};

/** "Safe, private and led by a doctor.": four short promises. */
export function HowWeWork() {
  return (
    <section aria-labelledby={TITLE_ID} className="bg-background">
      <div className="px-6 py-16 md:px-10 md:py-20 lg:px-page lg:py-24">
        <SectionHeader
          eyebrow={ABOUT_HOW_WE_WORK.eyebrow}
          title={ABOUT_HOW_WE_WORK.title}
          titleId={TITLE_ID}
        />
        <ul className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {ABOUT_HOW_WE_WORK.cards.map((card) => (
            <li key={card.id} data-reveal className="rounded-xl border border-border p-6">
              <InfoCardIcon icon={ICONS[card.id]} isAccent />
              <h3 className="mt-5 text-body-md font-bold text-foreground">{card.title}</h3>
              <p className="mt-2 text-body-compact text-muted">{card.description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
