import type { LegalBlock, LegalInline } from './types';

// A small reader for the Markdown the admin app writes (pages, FAQ answers), into the blocks our
// legal pages already draw (user, 2026-12-19: no Markdown library). It knows headings,
// paragraphs, lists, quotes, bold, italics and links. Nothing is ever inserted as HTML: a tag in
// the text stays text, and React escapes it.

export type MarkdownSection = { title: string; blocks: LegalBlock[] };
/** `lead`: what comes before the first "## " heading. */
export type MarkdownDoc = { lead: LegalBlock[]; sections: MarkdownSection[] };

// Our pages and anchors, web addresses, email and phone links. Anything else (`javascript:`,
// `data:`, "//other.site") loses its link and stays as text.
const SAFE_HREF = /^(\/(?!\/)|#|https?:\/\/|mailto:|tel:)/i;

export function safeHref(url: string) {
  const trimmed = url.trim();
  return SAFE_HREF.test(trimmed) ? trimmed : null;
}

// **bold** / __bold__, *italic* / _italic_ (not inside words, so snake_case and emails are safe),
// and [text](url).
const INLINE =
  /\*\*(.+?)\*\*|__(.+?)__|(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])|(?<![\w_])_(?!\s)(.+?)(?<!\s)_(?![\w_])|\[([^\]]+)\]\(([^)\s]+)\)/g;

/** One line of Markdown as text, links and emphasis. */
export function parseInline(text: string): LegalInline[] {
  const parts: LegalInline[] = [];
  let last = 0;
  for (const match of text.matchAll(INLINE)) {
    const [whole, bold1, bold2, em1, em2, linkText, url] = match;
    if (match.index > last) parts.push(text.slice(last, match.index));
    const bold = bold1 ?? bold2;
    const em = em1 ?? em2;
    if (bold !== undefined) parts.push({ text: bold, emphasis: 'strong' });
    else if (em !== undefined) parts.push({ text: em, emphasis: 'em' });
    else if (linkText !== undefined) {
      const href = safeHref(url ?? '');
      parts.push(href ? { text: linkText, href } : linkText);
    }
    last = match.index + whole.length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

/** The words alone, for headings, intros and search. */
export function plainText(parts: readonly LegalInline[]) {
  return parts.map((part) => (typeof part === 'string' ? part : part.text)).join('');
}

const HEADING = /^(#{1,6})\s+(.*?)\s*#*$/;
const LIST_ITEM = /^(?:[-*+]|\d+[.)])\s+(.*)$/;
const QUOTE = /^>\s?(.*)$/;

/**
 * A whole Markdown text. "## " starts a section; "# " is skipped (the page has its own title);
 * "### " and smaller become a bold line. Blank lines end paragraphs, lists and quotes.
 */
export function parseMarkdown(body: string): MarkdownDoc {
  const doc: MarkdownDoc = { lead: [], sections: [] };
  let blocks = doc.lead;
  let paragraph: string[] = [];
  let list: string[] = [];
  let quote: string[] = [];

  function flush() {
    if (paragraph.length > 0) {
      blocks.push({ type: 'paragraph', content: parseInline(paragraph.join(' ')) });
      paragraph = [];
    }
    if (list.length > 0) {
      blocks.push({ type: 'list', items: list.map(parseInline) });
      list = [];
    }
    if (quote.length > 0) {
      blocks.push({ type: 'callout', content: parseInline(quote.join(' ')) });
      quote = [];
    }
  }

  for (const raw of body.replace(/\r\n?/g, '\n').split('\n')) {
    const line = raw.trim();
    const heading = HEADING.exec(line);
    const item = LIST_ITEM.exec(line);
    const quoted = QUOTE.exec(line);

    if (!line) {
      flush();
    } else if (heading) {
      flush();
      const [, hashes = '', text = ''] = heading;
      const title = plainText(parseInline(text));
      if (hashes.length === 2) {
        const section: MarkdownSection = { title, blocks: [] };
        doc.sections.push(section);
        blocks = section.blocks;
      } else if (hashes.length > 2) {
        blocks.push({ type: 'paragraph', content: [{ text: title, emphasis: 'strong' }] });
      }
    } else if (item) {
      if (paragraph.length > 0 || quote.length > 0) flush();
      list.push(item[1] ?? '');
    } else if (quoted) {
      if (paragraph.length > 0 || list.length > 0) flush();
      quote.push(quoted[1] ?? '');
    } else {
      if (list.length > 0 || quote.length > 0) flush();
      paragraph.push(line);
    }
  }
  flush();
  return doc;
}

/** Every block of a text, sections included (an FAQ answer has no sections to speak of). */
export function markdownBlocks(body: string): LegalBlock[] {
  const { lead, sections } = parseMarkdown(body);
  return [
    ...lead,
    ...sections.flatMap(({ title, blocks }) => [
      { type: 'paragraph' as const, content: [{ text: title, emphasis: 'strong' as const }] },
      ...blocks,
    ]),
  ];
}
