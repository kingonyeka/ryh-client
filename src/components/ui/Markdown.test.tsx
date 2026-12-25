import { render, screen } from '@testing-library/react';

import { Markdown, parseMarkdown } from './Markdown';

describe('Markdown', () => {
  it('shows headings, lists, emphasis and safe links as page text', () => {
    render(
      <Markdown
        source={[
          '# Your starting point',
          '## Before you begin',
          '### A small step',
          'Write down **today’s** weight, *not* yesterday’s. Read [the guide](https://example.com/guide) or [your plan](/learn).',
          '1. Weigh in\n2) Measure',
          '- One\n* Two',
          'A line\nthat carries on.',
        ].join('\n\n')}
      />,
    );

    expect(screen.getByRole('heading', { level: 3, name: 'Your starting point' })).toBeVisible();
    expect(screen.getAllByRole('heading', { level: 4 })).toHaveLength(2);
    expect(screen.getByText('today’s').tagName).toBe('STRONG');
    expect(screen.getByText('not').tagName).toBe('EM');
    expect(screen.getByRole('link', { name: 'the guide' })).toHaveAttribute('target', '_blank');
    expect(screen.getByRole('link', { name: 'your plan' })).not.toHaveAttribute('target');
    expect(screen.getAllByRole('list')).toHaveLength(2);
    expect(screen.getByText('A line that carries on.')).toBeVisible();
  });

  it('never makes a link of anything but web, mail or site addresses', () => {
    const { container } = render(
      <Markdown source={'[click](javascript:void) and [here](//evil.example)'} />,
    );

    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(container).toHaveTextContent('click and here');
  });

  it('shows quotes and tables, and leaves placeholders to the page', () => {
    const { container } = render(
      <Markdown
        source={[
          '> Look at the direction it’s moving.',
          '| A1c | Means |\n| --- | --- |\n| Below 5.7% | Normal range |',
          '[[ask-chelsea]]',
        ].join('\n\n')}
      />,
    );

    expect(container.querySelector('blockquote')).toHaveTextContent('Look at the direction');
    expect(screen.getByRole('columnheader', { name: 'A1c' })).toBeVisible();
    expect(screen.getByRole('cell', { name: 'Normal range' })).toBeVisible();
    expect(container).not.toHaveTextContent('ask-chelsea');
  });
});

describe('parseMarkdown', () => {
  it('reads tables with or without a header row, quotes and placeholders', () => {
    expect(
      parseMarkdown(
        [
          '| Below 5.7% | Normal range |\n| 6.5% or higher | Diabetes range |',
          '| A1c | Means |\n|---|---|\n| 5.7% to 6.4% | Prediabetes |',
          '> One\n> — Dr. Dieter',
          '[[ask-chelsea]]',
          '[[not a placeholder]]',
        ].join('\n\n'),
      ),
    ).toEqual([
      {
        kind: 'table',
        header: null,
        rows: [
          ['Below 5.7%', 'Normal range'],
          ['6.5% or higher', 'Diabetes range'],
        ],
      },
      { kind: 'table', header: ['A1c', 'Means'], rows: [['5.7% to 6.4%', 'Prediabetes']] },
      { kind: 'quote', lines: ['One', '— Dr. Dieter'] },
      { kind: 'directive', name: 'ask-chelsea' },
      { kind: 'paragraph', text: '[[not a placeholder]]' },
    ]);
  });
});
