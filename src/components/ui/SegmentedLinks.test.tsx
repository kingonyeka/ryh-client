import { render, screen } from '@testing-library/react';

import { SegmentedLinks } from './SegmentedLinks';

const ITEMS = [
  { label: 'Privacy', href: '/privacy' },
  { label: 'Terms', href: '/terms' },
];

describe('SegmentedLinks', () => {
  it('links to each page and marks the current one', () => {
    render(<SegmentedLinks label="Legal documents" items={ITEMS} currentHref="/terms" />);

    expect(screen.getByRole('navigation', { name: 'Legal documents' })).toBeVisible();
    expect(screen.getByRole('link', { name: 'Terms' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Privacy' })).toHaveAttribute('href', '/privacy');
    expect(screen.getByRole('link', { name: 'Privacy' })).not.toHaveAttribute('aria-current');
  });
});
