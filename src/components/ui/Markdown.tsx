import { Fragment, type ReactNode } from 'react';

import { cn } from '@/lib/utils';

// A small, safe Markdown reader for text staff write (reading lessons, blog posts). It builds React
// elements, never HTML strings: headings, paragraphs, bullet and numbered lists, > quotes, | tables |,
// **bold**, *italics* and [links](https://…). A line that is only [[name]] is a placeholder the page
// fills in (the blog's "Ask Chelsea" box). Anything else shows as the text it is.

const INLINE = /(\*\*[^*]+\*\*|\*[^*\s][^*]*\*|\[[^\]]+\]\([^)\s]+\))/g;
const LINK = /^\[([^\]]+)\]\(([^)\s]+)\)$/;
const SAFE_LINK = /^(https?:\/\/|mailto:|\/(?!\/))/i;
const BULLET = /^\s*[-*]\s+/;
const NUMBERED = /^\s*\d+[.)]\s+/;
const HEADING = /^(#{1,3})\s+(.*)$/;
const QUOTE = /^\s*>\s?/;
const TABLE_ROW = /^\s*\|.*\|\s*$/;
const TABLE_DIVIDER = /^\s*\|?(\s*:?-+:?\s*\|)+\s*:?-*:?\s*$/;
const DIRECTIVE = /^\[\[([a-z0-9-]+)\]\]$/;

/** **Bold**, *italics* and safe links in a line of text. */
export function inline(text: string): ReactNode[] {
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

export type MarkdownBlock =
  | { kind: 'heading'; level: number; text: string }
  | { kind: 'paragraph'; text: string }
  | { kind: 'list'; isNumbered: boolean; items: string[] }
  | { kind: 'quote'; lines: string[] }
  | { kind: 'table'; header: string[] | null; rows: string[][] }
  | { kind: 'directive'; name: string };

const cellsOf = (line: string) =>
  line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim());

/** A table's rows; the first is its header when a |---| line follows it. */
function table(lines: string[]): MarkdownBlock {
  const hasHeader = lines.length > 1 && TABLE_DIVIDER.test(lines[1] ?? '');
  const rows = lines.filter((line) => !TABLE_DIVIDER.test(line)).map(cellsOf);
  return hasHeader
    ? { kind: 'table', header: rows[0] ?? null, rows: rows.slice(1) }
    : { kind: 'table', header: null, rows };
}

/** The source as blocks (paragraphs are separated by a blank line). */
export function parseMarkdown(source: string): MarkdownBlock[] {
  const result: MarkdownBlock[] = [];
  for (const chunk of source.replace(/\r\n/g, '\n').split(/\n\s*\n/)) {
    const lines = chunk.split('\n').filter((line) => line.trim() !== '');
    const first = lines[0];
    if (!first) continue;
    const heading = HEADING.exec(first.trim());
    const directive = DIRECTIVE.exec(first.trim());
    if (heading && lines.length === 1) {
      result.push({ kind: 'heading', level: heading[1]?.length ?? 1, text: heading[2] ?? '' });
    } else if (directive && lines.length === 1) {
      result.push({ kind: 'directive', name: directive[1] ?? '' });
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
    } else if (lines.every((line) => QUOTE.test(line))) {
      result.push({ kind: 'quote', lines: lines.map((l) => l.replace(QUOTE, '')) });
    } else if (lines.every((line) => TABLE_ROW.test(line))) {
      result.push(table(lines));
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
      {parseMarkdown(source).map((block, index) => {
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
        if (block.kind === 'quote') {
          return (
            <blockquote key={index} className="border-l-4 border-border pl-4 text-muted">
              {block.lines.map((line, lineIndex) => (
                <p key={lineIndex}>{inline(line)}</p>
              ))}
            </blockquote>
          );
        }
        if (block.kind === 'table') {
          return (
            <table key={index} className="w-full border-collapse text-left">
              {block.header && (
                <thead>
                  <tr className="border-b border-border">
                    {block.header.map((cell, cellIndex) => (
                      <th key={cellIndex} className="py-2 pr-4 font-semibold">
                        {inline(cell)}
                      </th>
                    ))}
                  </tr>
                </thead>
              )}
              <tbody>
                {block.rows.map((row, rowIndex) => (
                  <tr key={rowIndex} className="border-b border-border">
                    {row.map((cell, cellIndex) => (
                      <td key={cellIndex} className="py-2 pr-4">
                        {inline(cell)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          );
        }
        // Placeholders are for pages that fill them in; plain text has nothing to show.
        if (block.kind === 'directive') return null;
        return <p key={index}>{inline(block.text)}</p>;
      })}
    </div>
  );
}
