import Link from 'next/link';

import type { LegalInline } from '../../types';

/** Legal copy with its links (email addresses, other pages) in place. */
export function LegalText({ content }: { content: readonly LegalInline[] }) {
  return content.map((part, index) =>
    typeof part === 'string' ? (
      part
    ) : (
      <Link
        // The parts of one sentence never change order.
        key={index}
        href={part.href}
        className="rounded-sm underline underline-offset-2 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
      >
        {part.text}
      </Link>
    ),
  );
}
