import { parseMarkdown, type MarkdownBlock } from '@/components/ui/Markdown';

/** The heading that turns the list under it into the "Key takeaways" box (BL4·02). */
const TAKEAWAYS_HEADING = /^key takeaways$/i;
/** Where the box sits in "On this page". */
export const TAKEAWAYS_ID = 'key-takeaways';

export type OutlineSection = { id: string; text: string };

/** A body block, with the id "On this page" links to when it's a section heading. */
export type ArticleBlock = MarkdownBlock & { id?: string };

export type OutlinedArticle = {
  takeaways: { title: string; items: string[] } | null;
  /** "On this page": the takeaways box, then each `##` section. */
  sections: OutlineSection[];
  blocks: ArticleBlock[];
};

/** "What the numbers mean" → "what-the-numbers-mean", without the Markdown marks. */
function slugOf(text: string) {
  return (
    text
      .replace(/[*_`[\]()]/g, '')
      .toLowerCase()
      .replace(/[’']/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'section'
  );
}

/** Section headings: `#` and `##` (posts start their sections at `##`). */
const isSection = (block: MarkdownBlock) => block.kind === 'heading' && block.level <= 2;

/**
 * A post's Markdown as the article shows it: the "Key takeaways" list moved into its box, and an
 * id on every section heading for "On this page" (unique, so two "Summary" headings both work).
 */
export function outlineArticle(body: string): OutlinedArticle {
  const parsed = parseMarkdown(body);
  const used = new Set<string>();
  const uniqueId = (text: string) => {
    const base = slugOf(text);
    let id = base;
    for (let n = 2; used.has(id); n += 1) id = `${base}-${n}`;
    used.add(id);
    return id;
  };

  let takeaways: OutlinedArticle['takeaways'] = null;
  const sections: OutlineSection[] = [];
  const blocks: ArticleBlock[] = [];

  for (let index = 0; index < parsed.length; index += 1) {
    const block = parsed[index];
    if (!block) continue;
    const next = parsed[index + 1];
    if (
      !takeaways &&
      block.kind === 'heading' &&
      TAKEAWAYS_HEADING.test(block.text.trim()) &&
      next?.kind === 'list'
    ) {
      takeaways = { title: block.text.trim(), items: next.items };
      used.add(TAKEAWAYS_ID);
      sections.push({ id: TAKEAWAYS_ID, text: takeaways.title });
      index += 1;
      continue;
    }
    if (isSection(block) && block.kind === 'heading') {
      const id = uniqueId(block.text);
      sections.push({ id, text: block.text.replace(/[*_`]/g, '') });
      blocks.push({ ...block, id });
      continue;
    }
    blocks.push(block);
  }

  return { takeaways, sections, blocks };
}

/** The last line of a quote is its attribution when it starts with a dash ("— Dr. Dieter"). */
const ATTRIBUTION = /^\s*(—|–|--)\s*/;

export function splitQuote(lines: readonly string[]) {
  const last = lines.at(-1);
  if (lines.length > 1 && last && ATTRIBUTION.test(last)) {
    return { lines: lines.slice(0, -1), cite: last.replace(ATTRIBUTION, '') };
  }
  return { lines: [...lines], cite: null };
}
