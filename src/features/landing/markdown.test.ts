import { markdownBlocks, parseInline, parseMarkdown, plainText, safeHref } from './markdown';

describe('parseInline', () => {
  it('reads bold, italics and links', () => {
    expect(
      parseInline('We **never** sell it, *ever*. See [our terms](/terms) or __call__ _us_.'),
    ).toEqual([
      'We ',
      { text: 'never', emphasis: 'strong' },
      ' sell it, ',
      { text: 'ever', emphasis: 'em' },
      '. See ',
      { text: 'our terms', href: '/terms' },
      ' or ',
      { text: 'call', emphasis: 'strong' },
      ' ',
      { text: 'us', emphasis: 'em' },
      '.',
    ]);
  });

  it('leaves underscores inside words and email addresses alone', () => {
    expect(parseInline('Write to first_last@example.com about snake_case_names.')).toEqual([
      'Write to first_last@example.com about snake_case_names.',
    ]);
  });

  it('keeps email, phone and web links, and drops any other kind', () => {
    expect(parseInline('[Email](mailto:test@example.com)')).toEqual([
      { text: 'Email', href: 'mailto:test@example.com' },
    ]);
    expect(parseInline('[Site](https://example.com)')).toEqual([
      { text: 'Site', href: 'https://example.com' },
    ]);
    expect(parseInline('[Click](javascript:alert(1))')).toEqual(['Click', ')']);
    expect(parseInline('[Away](//other.site)')).toEqual(['Away']);
  });

  it('keeps HTML as plain text', () => {
    expect(parseInline('<script>alert(1)</script> <b>hi</b>')).toEqual([
      '<script>alert(1)</script> <b>hi</b>',
    ]);
  });
});

describe('safeHref', () => {
  it.each([
    ['/privacy', '/privacy'],
    ['#section', '#section'],
    [' https://example.com ', 'https://example.com'],
    ['tel:+15550100', 'tel:+15550100'],
    ['data:text/html,hi', null],
    ['ftp://example.com', null],
  ])('%p → %p', (url, expected) => {
    expect(safeHref(url)).toBe(expected);
  });
});

describe('parseMarkdown', () => {
  it('splits a page into its lead and "## " sections, with lists and quotes', () => {
    const doc = parseMarkdown(
      [
        '# Privacy policy',
        'How we keep your information safe.',
        '',
        '## What we collect',
        'Your **name** and email,',
        'and your answers.',
        '- Account details',
        '* Visit notes',
        '1. Payments',
        '',
        '> We never sell your information.',
        '',
        '### Cookies',
        'Only the ones we need.',
        '## Your rights  ##',
        'Ask us any time.',
      ].join('\r\n'),
    );

    expect(doc.lead).toEqual([
      { type: 'paragraph', content: ['How we keep your information safe.'] },
    ]);
    expect(doc.sections.map(({ title }) => title)).toEqual(['What we collect', 'Your rights']);
    expect(doc.sections[0]?.blocks).toEqual([
      {
        type: 'paragraph',
        content: ['Your ', { text: 'name', emphasis: 'strong' }, ' and email, and your answers.'],
      },
      { type: 'list', items: [['Account details'], ['Visit notes'], ['Payments']] },
      { type: 'callout', content: ['We never sell your information.'] },
      { type: 'paragraph', content: [{ text: 'Cookies', emphasis: 'strong' }] },
      { type: 'paragraph', content: ['Only the ones we need.'] },
    ]);
  });

  it('starts a new paragraph after a list or a quote', () => {
    const { lead } = parseMarkdown('- One\nAfter the list\n> Quoted\nAfter the quote');

    expect(lead.map(({ type }) => type)).toEqual(['list', 'paragraph', 'callout', 'paragraph']);
  });
});

describe('markdownBlocks', () => {
  it('flattens sections into bold lines, for short answers', () => {
    expect(markdownBlocks('Yes.\n\n## Why\nBecause.')).toEqual([
      { type: 'paragraph', content: ['Yes.'] },
      { type: 'paragraph', content: [{ text: 'Why', emphasis: 'strong' }] },
      { type: 'paragraph', content: ['Because.'] },
    ]);
  });
});

describe('plainText', () => {
  it('joins the words of every part', () => {
    expect(plainText(parseInline('See **this** [link](/a).'))).toBe('See this link.');
  });
});
