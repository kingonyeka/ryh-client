import { Fragment, type ReactNode } from 'react';

import { CheckCircleIcon } from '@/components/ui/icons';
import { inline } from '@/components/ui/Markdown';
import { cn } from '@/lib/utils';

import {
  splitQuote,
  TAKEAWAYS_ID,
  type ArticleBlock,
  type OutlinedArticle,
} from '../article-outline';

import type { Post } from '../schemas';

import { AskChelseaBox } from './AskChelseaBox';

/** Sections stop below the sticky header and the reading bar when jumped to. */
const SECTION_SCROLL = 'scroll-mt-28';

function Takeaways({ takeaways }: { takeaways: NonNullable<OutlinedArticle['takeaways']> }) {
  return (
    <section
      id={TAKEAWAYS_ID}
      aria-labelledby={`${TAKEAWAYS_ID}-title`}
      className={cn('rounded-sm bg-accent-subtle p-6', SECTION_SCROLL)}
    >
      <h2 id={`${TAKEAWAYS_ID}-title`} className="text-subheading font-semibold text-accent">
        {takeaways.title}
      </h2>
      <ul className="mt-3 flex flex-col gap-2">
        {takeaways.items.map((item, index) => (
          <li key={index} className="flex gap-3 text-body text-foreground">
            <CheckCircleIcon className="mt-0.5 size-5 text-accent" />
            <span>{inline(item)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** A two-column table is BL4·02's ranges: the value, then its label in a pill. */
function RangeTable({ block }: { block: Extract<ArticleBlock, { kind: 'table' }> }) {
  return (
    <table className="w-full border-separate border-spacing-0 overflow-hidden rounded-sm border border-border text-left">
      {block.header && (
        <thead className="sr-only">
          <tr>
            {block.header.map((cell, index) => (
              <th key={index} scope="col">
                {inline(cell)}
              </th>
            ))}
          </tr>
        </thead>
      )}
      <tbody>
        {block.rows.map((row, rowIndex) => (
          <tr key={rowIndex}>
            {row.map((cell, cellIndex) => {
              const isLabel = row.length === 2 && cellIndex === 1;
              return (
                <td
                  key={cellIndex}
                  className={cn(
                    'px-4 py-4',
                    rowIndex > 0 && 'border-t border-border',
                    isLabel ? 'text-right' : 'text-body-lg font-medium text-foreground',
                  )}
                >
                  {isLabel ? (
                    <span className="inline-block rounded-sm bg-surface px-2 py-1 text-caption text-muted">
                      {inline(cell)}
                    </span>
                  ) : (
                    inline(cell)
                  )}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Block({ block, post }: { block: ArticleBlock; post: Post }): ReactNode {
  switch (block.kind) {
    case 'heading':
      if (block.level <= 2) {
        return (
          <h2
            id={block.id}
            className={cn('mt-2 text-h2 text-foreground md:text-h1', SECTION_SCROLL)}
          >
            {inline(block.text)}
          </h2>
        );
      }
      return <h3 className="mt-2 text-subheading text-foreground">{inline(block.text)}</h3>;
    case 'list': {
      if (block.isNumbered) {
        return (
          <ol className="flex list-decimal flex-col gap-4 pl-6 text-body-lg text-foreground marker:text-primary">
            {block.items.map((item, index) => (
              <li key={index}>{inline(item)}</li>
            ))}
          </ol>
        );
      }
      return (
        <ul className="flex flex-col gap-4 text-body-lg text-foreground">
          {block.items.map((item, index) => (
            <li key={index} className="flex gap-3">
              <span
                aria-hidden="true"
                className="mt-2.5 size-1.5 shrink-0 rounded-full bg-primary"
              />
              <span>{inline(item)}</span>
            </li>
          ))}
        </ul>
      );
    }
    case 'quote': {
      const { lines, cite } = splitQuote(block.lines);
      return (
        <figure className="border-l-4 border-primary py-1 pl-5">
          <blockquote className="text-h3 font-semibold text-foreground">
            {lines.map((line, index) => (
              <p key={index}>{inline(line)}</p>
            ))}
          </blockquote>
          {cite && <figcaption className="mt-2 text-caption text-muted">{cite}</figcaption>}
        </figure>
      );
    }
    case 'table':
      return <RangeTable block={block} />;
    case 'directive':
      return block.name === 'ask-chelsea' && post.askChelsea ? (
        <AskChelseaBox slug={post.slug} chelsea={post.askChelsea} />
      ) : null;
    case 'paragraph':
      return <p className="text-body-lg text-foreground">{inline(block.text)}</p>;
  }
}

/** Something placed in the text after a section (1 = after the first), e.g. a promo. */
export type BodyInsert = { afterSection: number; key: string; node: ReactNode };

const isSectionHeading = (block: ArticleBlock) => block.kind === 'heading' && block.level <= 2;

/**
 * The body in reading order, with each insert just before the heading that starts the section
 * after its own. Inserts past the last section follow the text.
 */
function withInserts(blocks: readonly ArticleBlock[], inserts: readonly BodyInsert[]) {
  const pending = [...inserts].sort((a, b) => a.afterSection - b.afterSection);
  const items: ({ kind: 'block'; block: ArticleBlock } | { kind: 'insert'; insert: BodyInsert })[] =
    [];
  let sections = 0;
  for (const block of blocks) {
    if (isSectionHeading(block)) {
      while (pending[0] && pending[0].afterSection <= sections && sections > 0) {
        const insert = pending.shift();
        if (insert) items.push({ kind: 'insert', insert });
      }
      sections += 1;
    }
    items.push({ kind: 'block', block });
  }
  for (const insert of pending) items.push({ kind: 'insert', insert });
  return items;
}

type ArticleBodyProps = {
  post: Post;
  outline: OutlinedArticle;
  id: string;
  inserts?: readonly BodyInsert[];
  className?: string;
};

/**
 * BL4·02's article: the takeaways box, then the post's Markdown in the article's styles, with
 * the promos placed between sections. Links in the text go through the shared Markdown reader,
 * so only safe addresses become links.
 */
export function ArticleBody({ post, outline, id, inserts = [], className }: ArticleBodyProps) {
  return (
    <div id={id} className={cn('flex flex-col gap-6', className)}>
      {outline.takeaways && <Takeaways takeaways={outline.takeaways} />}
      {withInserts(outline.blocks, inserts).map((item, index) =>
        item.kind === 'block' ? (
          <Block key={index} block={item.block} post={post} />
        ) : (
          <Fragment key={item.insert.key}>{item.insert.node}</Fragment>
        ),
      )}
    </div>
  );
}
