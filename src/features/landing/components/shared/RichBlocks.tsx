import type { LegalBlock } from '../../types';
import { LegalText } from '../legal/LegalText';

/** The admin app's Markdown (already read into blocks) for short answers: paragraphs and lists. */
export function RichBlocks({ blocks }: { blocks: readonly LegalBlock[] }) {
  return (
    <div className="flex flex-col gap-3">
      {blocks.map((block, index) =>
        // Blocks keep their order; their position is their identity.
        block.type === 'list' ? (
          <ul key={index} className="flex list-disc flex-col gap-1 pl-5">
            {block.items.map((item, itemIndex) => (
              <li key={itemIndex}>
                <LegalText content={item} />
              </li>
            ))}
          </ul>
        ) : (
          <p
            key={index}
            className={block.type === 'callout' ? 'font-semibold text-action-text' : undefined}
          >
            <LegalText content={block.content} />
          </p>
        ),
      )}
    </div>
  );
}
