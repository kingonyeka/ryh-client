import { Accordion } from '@/components/ui/Accordion';

import { FAQ_SECTION } from '../../content/faq';
import type { FaqEntry } from '../../types';

const TITLE_ID = 'faq-title';

/** "Questions? We've got answers.": heading and intro on the left, the questions on the right. */
export function FaqSection({ entries }: { entries: readonly FaqEntry[] }) {
  const items = entries.map((entry) => ({
    id: entry.id,
    title: entry.question,
    content: <p>{entry.answer}</p>,
  }));
  const firstId = entries[0]?.id;

  return (
    <section aria-labelledby={TITLE_ID} className="bg-surface">
      <div className="mx-auto flex max-w-360 flex-col gap-10 px-6 py-16 md:px-10 lg:flex-row lg:justify-between lg:gap-12 lg:px-20 lg:py-20">
        <div className="lg:max-w-150">
          <h2 id={TITLE_ID} className="text-h1 text-foreground md:text-display">
            {FAQ_SECTION.title}
          </h2>
          <p className="mt-5 max-w-100 text-body-md text-foreground">{FAQ_SECTION.intro}</p>
        </div>
        <Accordion
          items={items}
          defaultOpenIds={firstId ? [firstId] : []}
          className="w-full lg:w-173 lg:shrink-0"
          classNames={{
            item: 'rounded-lg border border-transparent bg-background px-6 py-6 shadow-low',
            itemOpen: 'border-orange-100',
            title: 'text-subheading font-semibold text-foreground',
            content: 'mt-4 text-body-md text-muted',
          }}
        />
      </div>
    </section>
  );
}
