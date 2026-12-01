import { render, screen } from '@testing-library/react';

import { MarketingHeader } from './MarketingHeader';

describe('MarketingHeader', () => {
  it('links home through the logo and to log in', () => {
    render(<MarketingHeader />);

    expect(screen.getByRole('banner')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Reclaim Your Health' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: 'Already have an account? Log in' })).toHaveAttribute(
      'href',
      '/login',
    );
  });
});
