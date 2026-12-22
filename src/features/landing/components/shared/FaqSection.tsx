import { Accordion } from '@/components/ui/Accordion';
import { PriceText } from '@/features/checkout';
import { cn } from '@/lib/utils';

import { FAQ_SECTION } from '../../content/faq';
import type { FaqEntry } from '../../types';
import { RichBlocks } from './RichBlocks';

const TITLE_ID = 'faq-title';

// A1 draws shadowed cards; 03 draws outlined cards, smaller questions, a narrower column and the
// heading set lower. Both use the orange plus / minus (newest fixes: plus everywhere, in orange).
const VARIANTS = {
  landing: {
    heading: '',
    width: 'lg:w-173',
    list: 'gap-3',
    icon: 'plusMinus',
    classNames: {
      item: 'rounded-lg border border-transparent bg-background px-6 py-6 shadow-low',
      itemOpen: 'border-orange-100',
      title: 'text-subheading font-semibold text-foreground',
      content: 'mt-4 text-body-md text-muted',
      icon: 'text-primary',
    },
  },
  coaching: {
    heading: 'lg:pt-12',
    width: 'lg:w-158',
    list: 'gap-4',
    icon: 'plusMinus',
    classNames: {
      item: 'rounded-lg border border-border bg-background px-6 py-6',
      title: 'text-body-md font-bold text-foreground',
      content: 'mt-4 text-body-md text-muted',
      icon: 'text-primary',
    },
  },
} as const;

type FaqSectionProps = {
  entries: readonly FaqEntry[];
  variant?: keyof typeof VARIANTS;
};

/** "Questions? We've got answers.": heading and intro on the left, the questions on the right. */
export function FaqSection({ entries, variant = 'landing' }: FaqSectionProps) {
  const style = VARIANTS[variant];
  const items = entries.map((entry) => ({
    id: entry.id,
    title: entry.question,
    // The admin app's answers come as Markdown; ours have price placeholders.
    content: entry.blocks ? (
      <RichBlocks blocks={entry.blocks} />
    ) : (
      <p>
        <PriceText text={entry.answer} />
      </p>
    ),
  }));

  return (
    <section aria-labelledby={TITLE_ID} className="bg-surface">
      <div className="flex flex-col gap-10 px-6 py-16 md:px-10 md:py-20 lg:flex-row lg:justify-between lg:gap-12 lg:px-page lg:py-24">
        <div data-reveal className={cn('lg:max-w-150', style.heading)}>
          <h2 id={TITLE_ID} className="text-h1 text-foreground md:text-display">
            {FAQ_SECTION.title}
          </h2>
          <p className="mt-5 max-w-100 text-body-md text-foreground">
            <PriceText text={FAQ_SECTION.intro} />
          </p>
        </div>
        <div data-reveal className={cn('w-full lg:shrink-0', style.width)}>
          {/* One answer at a time, in a list that keeps the same height (user). */}
          <Accordion
            items={items}
            mode="single"
            isHeightReserved
            // All answers start closed (feedback round 5).
            icon={style.icon}
            className={cn('w-full', style.list)}
            classNames={style.classNames}
          />
        </div>
      </div>
    </section>
  );
}
