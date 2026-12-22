import type { ComponentType } from 'react';

import { CheckCircleIcon, XCircleIcon, type IconProps } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

import { COACHING_FIT } from '../../content/coaching';
import { SectionHeader } from '../shared/SectionHeader';

const TITLE_ID = 'fit-title';

type FitListProps = {
  title: string;
  items: readonly string[];
  icon: ComponentType<IconProps>;
  className: string;
  iconClassName: string;
  textClassName: string;
};

function FitList({
  title,
  items,
  icon: Icon,
  className,
  iconClassName,
  textClassName,
}: FitListProps) {
  return (
    <div data-reveal className={cn('rounded-lg p-9', className)}>
      <h3 className="text-subheading text-action-text">{title}</h3>
      {/* Lines between the items (newest fixes). */}
      <ul className="mt-5 flex flex-col divide-y divide-border">
        {items.map((item) => (
          <li
            key={item}
            className={cn('flex gap-3 py-4 text-body-md first:pt-0 last:pb-0', textClassName)}
          >
            <span className="flex h-6 shrink-0 items-center">
              <Icon className={cn('size-5', iconClassName)} />
            </span>
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * "Is it for you?": who the program suits, and who should look elsewhere. Green for the good
 * side, grey for the other, so the eye lands on "built for you" first (newest fixes).
 */
export function FitCheck() {
  return (
    <section aria-labelledby={TITLE_ID} className="bg-background">
      <div className="px-6 py-16 md:px-10 md:py-20 lg:px-page lg:py-20">
        <SectionHeader
          eyebrow={COACHING_FIT.eyebrow}
          title={COACHING_FIT.title}
          titleId={TITLE_ID}
          titleClassName="text-action-text"
          className="max-w-220"
        />
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <FitList
            title={COACHING_FIT.forYouTitle}
            items={COACHING_FIT.forYou}
            icon={CheckCircleIcon}
            className="bg-success-25"
            iconClassName="text-success-500"
            textClassName="text-action-text"
          />
          <FitList
            title={COACHING_FIT.elsewhereTitle}
            items={COACHING_FIT.elsewhere}
            icon={XCircleIcon}
            className="bg-surface"
            iconClassName="text-subtle"
            textClassName="text-muted"
          />
        </div>
      </div>
    </section>
  );
}
