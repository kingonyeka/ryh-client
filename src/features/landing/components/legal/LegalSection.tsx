import { InfoIcon } from '@/components/ui/icons';

import type { LegalBlock, LegalSection as Section } from '../../types';

import { LegalText } from './LegalText';

function Block({ block }: { block: LegalBlock }) {
  switch (block.type) {
    case 'paragraph':
      return (
        <p>
          <LegalText content={block.content} />
        </p>
      );
    case 'list':
      return (
        <ul className="flex flex-col gap-2">
          {block.items.map((item, index) => (
            // Items are fixed copy; their position is their identity.
            <li key={index} className="flex gap-3">
              <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />
              <span>
                <LegalText content={item} />
              </span>
            </li>
          ))}
        </ul>
      );
    case 'callout':
      return (
        <p className="flex gap-3 rounded-lg bg-warning-50 p-4 text-label text-warning-800">
          <InfoIcon className="size-5" />
          <span>
            <LegalText content={block.content} />
          </span>
        </p>
      );
  }
}

type LegalSectionProps = { section: Section; number: string };

/** One numbered section of a legal page: "01 Who we are" and its paragraphs, lists and notes. */
export function LegalSection({ section, number }: LegalSectionProps) {
  const titleId = `${section.id}-title`;

  return (
    <section
      id={section.id}
      aria-labelledby={titleId}
      data-reveal
      className="scroll-mt-6 border-t border-border pt-11 pb-10 first:border-t-0 first:pt-0"
    >
      <h2 id={titleId} className="flex items-baseline gap-3 text-h2 text-action-text">
        <span className="text-body-sm font-semibold text-primary">{number}</span>
        {section.title}
      </h2>
      <div className="mt-4 flex flex-col gap-4 text-body-md text-muted">
        {section.blocks.map((block, index) => (
          // Blocks are fixed copy; their position is their identity.
          <Block key={index} block={block} />
        ))}
      </div>
    </section>
  );
}
