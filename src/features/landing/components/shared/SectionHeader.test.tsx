import { render, screen } from '@testing-library/react';

import { SectionHeader } from './SectionHeader';

describe('SectionHeader', () => {
  it('shows the eyebrow, an h2 and the intro', () => {
    render(
      <SectionHeader
        eyebrow="Why weight gets stuck"
        title="Six things"
        intro="Calories matter."
        titleId="t"
      />,
    );

    expect(screen.getByText('Why weight gets stuck')).toBeVisible();
    expect(screen.getByRole('heading', { level: 2, name: 'Six things' })).toHaveAttribute(
      'id',
      't',
    );
    expect(screen.getByText('Calories matter.')).toBeVisible();
  });

  it('leaves the intro out when there is none', () => {
    const { container } = render(<SectionHeader eyebrow="Eyebrow" title="Title" />);

    expect(container.querySelectorAll('p')).toHaveLength(1);
  });

  it('uses light text on navy sections', () => {
    render(<SectionHeader eyebrow="Eyebrow" title="Title" intro="Intro" tone="dark" />);

    expect(screen.getByRole('heading', { level: 2 })).toHaveClass('text-on-brand');
    expect(screen.getByText('Intro')).toHaveClass('text-on-brand-muted');
  });
});
