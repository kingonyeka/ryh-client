import { render, screen } from '@testing-library/react';

import { Logo } from './Logo';

describe('Logo', () => {
  it('links home with the brand name as its accessible name', () => {
    render(<Logo />);

    expect(screen.getByRole('link', { name: 'Reclaim Your Health' })).toHaveAttribute('href', '/');
  });
});
