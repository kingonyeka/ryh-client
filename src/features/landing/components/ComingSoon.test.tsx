import { render, screen } from '@testing-library/react';

import { ComingSoon } from './ComingSoon';

describe('ComingSoon', () => {
  it('has one heading and a way into sign-up', () => {
    render(<ComingSoon />);

    expect(screen.getByRole('main')).toContainElement(
      screen.getByRole('heading', { level: 1, name: 'Coming soon' }),
    );
    expect(screen.getAllByRole('heading')).toHaveLength(1);
    expect(screen.queryByText('This page is coming soon.')).toBeNull();
    expect(screen.getByRole('link', { name: 'Sign up' })).toHaveAttribute('href', '/signup');
  });

  it("names a page that isn't built yet", () => {
    render(<ComingSoon title="About" />);

    expect(screen.getByRole('heading', { level: 1, name: 'About' })).toBeVisible();
    expect(screen.getByText('This page is coming soon.')).toBeVisible();
  });
});
