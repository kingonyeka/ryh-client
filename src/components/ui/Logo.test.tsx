import { render, screen } from '@testing-library/react';

import { Logo } from './Logo';

describe('Logo', () => {
  it('links home with the brand name as its accessible name', () => {
    render(<Logo />);

    expect(screen.getByRole('link', { name: 'Reclaim Your Health' })).toHaveAttribute('href', '/');
  });

  it.each([
    ['light', 'reclaim-logo.png'],
    ['dark', 'reclaim-logo-dark.png'],
  ] as const)('uses the %s wordmark file', (variant, file) => {
    render(<Logo variant={variant} />);

    expect(screen.getByRole('img', { name: 'Reclaim Your Health' })).toHaveAttribute(
      'src',
      expect.stringContaining(file),
    );
  });
});
