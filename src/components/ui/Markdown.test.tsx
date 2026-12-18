import { render, screen } from '@testing-library/react';

import { Markdown } from './Markdown';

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
});
