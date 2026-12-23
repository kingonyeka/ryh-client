import Link from 'next/link';

import { buttonClasses } from '@/components/ui/Button';
import { DocumentIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

import { CHAT_COPY } from '../content';
import { chatLink, domainOf } from '../links';
import type { ChelseaButton } from '../schemas';

/**
 * CW·04: a link Chelsea sent, as a card. The API sends only the button's label and URL, so there
 * is no photo or description yet (references/backend-requests.md).
 */
export function LinkCard({ button }: { button: ChelseaButton }) {
  const link = button.url === null ? null : chatLink(button.url);
  if (!link || button.url === null) return null;

  const buttonClass = cn(buttonClasses({ size: 'sm', isFullWidth: true, element: 'link' }), 'mt-3');

  return (
    <article
      aria-label={button.label}
      className="w-70 max-w-full rounded-lg border border-border bg-background p-3"
    >
      <p className="flex items-center gap-2 text-eyebrow tracking-wide text-orange-800 uppercase">
        <DocumentIcon className="size-4" />
        {CHAT_COPY.linkEyebrow}
      </p>
      <h3 className="mt-2 text-body-compact font-semibold text-foreground">{button.label}</h3>
      <p className="mt-1 truncate text-caption text-subtle">{domainOf(button.url)}</p>
      {link.kind === 'internal' ? (
        <Link href={link.href} className={buttonClass}>
          {CHAT_COPY.linkOpen}
        </Link>
      ) : (
        <a href={link.href} target="_blank" rel="noopener noreferrer" className={buttonClass}>
          {CHAT_COPY.linkOpen}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      )}
    </article>
  );
}
