import type { ComponentType } from 'react';

import {
  BookIcon,
  ClipboardCheckIcon,
  FlaskIcon,
  UsersIcon,
  type IconProps,
} from '@/components/ui/icons';

import { COACHING_WEEK } from '../../content/coaching';
import { SectionHeader } from '../shared/SectionHeader';

const TITLE_ID = 'week-title';

// Icons that say what each part is: the group, the lesson, the experiment, the check-in
// (newest fixes).
const ICONS: Record<(typeof COACHING_WEEK.cards)[number]['id'], ComponentType<IconProps>> = {
  live: UsersIcon,
  lesson: BookIcon,
  experiment: FlaskIcon,
  'check-in': ClipboardCheckIcon,
};

/** "Weekly meetings.": the four parts of each week. */
export function WeekSection() {
  return (
    <section aria-labelledby={TITLE_ID} className="bg-background">
      <div className="px-6 pt-16 md:px-10 lg:px-page lg:pt-24 lg:pb-24">
        <SectionHeader
          eyebrow={COACHING_WEEK.eyebrow}
          title={COACHING_WEEK.title}
          titleId={TITLE_ID}
          titleClassName="text-action-text"
        />
        <ul className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {COACHING_WEEK.cards.map((card) => {
            const Icon = ICONS[card.id];

            return (
              <li key={card.id} data-reveal className="rounded-xl bg-surface p-7">
                <p className="text-eyebrow text-primary uppercase">{card.when}</p>
                <span className="mt-3 flex size-14 items-center justify-center rounded-xl bg-primary">
                  <Icon strokeWidth={2} className="size-7 text-on-primary" />
                </span>
                <h3 className="mt-3 text-subheading text-action-text">{card.title}</h3>
                <p className="mt-3 text-body-compact text-muted">{card.description}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
