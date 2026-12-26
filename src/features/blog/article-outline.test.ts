import { outlineArticle, splitQuote, TAKEAWAYS_ID } from './article-outline';
import { A1C_BODY } from './test-data';

describe('outlineArticle', () => {
  it('moves the key takeaways into their box and lists the sections for "On this page"', () => {
    const outline = outlineArticle(A1C_BODY);

    expect(outline.takeaways).toEqual({
      title: 'Key takeaways',
      items: [
        'A1c shows your average blood sugar over the last 2 to 3 months.',
        'Below 5.7% is in the normal range.',
      ],
    });
    expect(outline.sections).toEqual([
      { id: TAKEAWAYS_ID, text: 'Key takeaways' },
      { id: 'what-a1c-measures', text: 'What A1c measures' },
      { id: 'what-the-numbers-mean', text: 'What the numbers mean' },
      { id: 'questions-for-your-doctor', text: 'Questions for your doctor' },
    ]);
    expect(outline.blocks[0]).toEqual({
      kind: 'heading',
      level: 2,
      text: 'What A1c measures',
      id: 'what-a1c-measures',
    });
    // ### headings stay in the text but not in the outline.
    expect(outline.blocks.at(-1)).toEqual({ kind: 'heading', level: 3, text: 'Before your visit' });
  });

  it('gives repeated headings their own ids, and keeps a takeaways heading with no list', () => {
    const outline = outlineArticle(
      '## Key takeaways\n\nJust text.\n\n## Summary\n\n## **Summary**',
    );

    expect(outline.takeaways).toBeNull();
    expect(outline.sections.map((section) => section.id)).toEqual([
      'key-takeaways',
      'summary',
      'summary-2',
    ]);
    expect(outline.sections[2]?.text).toBe('Summary');
  });

  it('names a heading with no letters', () => {
    expect(outlineArticle('## ???').sections[0]?.id).toBe('section');
  });
});

describe('splitQuote', () => {
  it('reads a last line starting with a dash as the attribution', () => {
    expect(splitQuote(['Look at the direction.', '— Dr. Dieter'])).toEqual({
      lines: ['Look at the direction.'],
      cite: 'Dr. Dieter',
    });
    expect(splitQuote(['-- Just a quote'])).toEqual({ lines: ['-- Just a quote'], cite: null });
  });
});
