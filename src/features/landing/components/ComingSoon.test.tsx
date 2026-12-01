import { render, screen } from '@testing-library/react';

import { ComingSoon } from './ComingSoon';

describe('ComingSoon', () => {
  it('has one heading and a way into sign-up', () => {
    render(<ComingSoon />);

    expect(screen.getByRole('main')).toContainElement(
      screen.getByRole('heading', { level: 1, name: 'Coming soon' }),
    );
    expect(screen.getAllByRole('heading')).toHaveLength(1);
    expect(screen.getByRole('link', { name: 'Sign up' })).toHaveAttribute('href', '/signup');
  });
});
