import Link from 'next/link';

import type { LegalInline } from '../../types';

/** Legal copy (and the admin app's Markdown) with its links and bold or italic words in place. */
export function LegalText({ content }: { content: readonly LegalInline[] }) {
  return content.map((part, index) => {
    if (typeof part === 'string') return part;
    // The parts of one sentence never change order, so their position is their key.
    if ('emphasis' in part) {
      return part.emphasis === 'strong' ? (
        <strong key={index} className="font-semibold text-action-text">
          {part.text}
        </strong>
      ) : (
        <em key={index}>{part.text}</em>
      );
    }
    return (
      <Link
        key={index}
        href={part.href}
        className="rounded-sm underline underline-offset-2 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
      >
        {part.text}
      </Link>
    );
  });
}
