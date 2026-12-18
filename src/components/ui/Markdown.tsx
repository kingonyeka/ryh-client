import { Fragment, type ReactNode } from 'react';

import { cn } from '@/lib/utils';

// A small, safe Markdown reader for text staff write (reading lessons). It builds React elements,
// never HTML strings: headings, paragraphs, bullet and numbered lists, **bold**, *italics* and
// [links](https://…). Anything else shows as the text it is.

const INLINE = /(\*\*[^*]+\*\*|\*[^*\s][^*]*\*|\[[^\]]+\]\([^)\s]+\))/g;
const LINK = /^\[([^\]]+)\]\(([^)\s]+)\)$/;
const SAFE_LINK = /^(https?:\/\/|mailto:|\/(?!\/))/i;
const BULLET = /^\s*[-*]\s+/;
const NUMBERED = /^\s*\d+[.)]\s+/;
const HEADING = /^(#{1,3})\s+(.*)$/;

function inline(text: string): ReactNode[] {
  return text.split(INLINE).map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    }
    const link = LINK.exec(part);
    if (link) {
      const [, label = '', href = ''] = link;
      if (!SAFE_LINK.test(href)) return <Fragment key={index}>{label}</Fragment>;
      const isExternal = /^https?:/i.test(href);
      return (
        <a
          key={index}
          href={href}
          className="font-semibold text-heading underline"
          {...(isExternal && { target: '_blank', rel: 'noopener noreferrer' })}
        >
          {label}
        </a>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return <em key={index}>{part.slice(1, -1)}</em>;
    }
    return <Fragment key={index}>{part}</Fragment>;
  });
}

type Block =
  | { kind: 'heading'; level: number; text: string }
  | { kind: 'paragraph'; text: string }
  | { kind: 'list'; isNumbered: boolean; items: string[] };

function blocks(source: string): Block[] {
  const result: Block[] = [];
  for (const chunk of source.replace(/\r\n/g, '\n').split(/\n\s*\n/)) {
    const lines = chunk.split('\n').filter((line) => line.trim() !== '');
    const first = lines[0];
    if (!first) continue;
    const heading = HEADING.exec(first.trim());
    if (heading && lines.length === 1) {
      result.push({ kind: 'heading', level: heading[1]?.length ?? 1, text: heading[2] ?? '' });
    } else if (lines.every((line) => BULLET.test(line))) {
      result.push({
        kind: 'list',
        isNumbered: false,
        items: lines.map((l) => l.replace(BULLET, '')),
      });
    } else if (lines.every((line) => NUMBERED.test(line))) {
      result.push({
        kind: 'list',
        isNumbered: true,
        items: lines.map((l) => l.replace(NUMBERED, '')),
      });
    } else {
      result.push({ kind: 'paragraph', text: lines.join(' ') });
    }
  }
  return result;
}

const HEADING_CLASSES = ['text-h3', 'text-subheading', 'text-title'] as const;

/** Markdown as page text. Headings start at <h3>: the page has its own <h1> and <h2>. */
export function Markdown({ source, className }: { source: string; className?: string }) {
  return (
    <div className={cn('flex flex-col gap-4 text-body-lg text-foreground', className)}>
      {blocks(source).map((block, index) => {
        if (block.kind === 'heading') {
          const Tag = block.level === 1 ? 'h3' : 'h4';
          return (
            <Tag key={index} className={cn('mt-2 text-heading', HEADING_CLASSES[block.level - 1])}>
              {inline(block.text)}
            </Tag>
          );
        }
        if (block.kind === 'list') {
          const List = block.isNumbered ? 'ol' : 'ul';
          return (
            <List
              key={index}
              className={cn(
                'flex flex-col gap-2 pl-6',
                block.isNumbered ? 'list-decimal' : 'list-disc',
              )}
            >
              {block.items.map((item, itemIndex) => (
                <li key={itemIndex}>{inline(item)}</li>
              ))}
            </List>
          );
        }
        return <p key={index}>{inline(block.text)}</p>;
      })}
    </div>
  );
}
