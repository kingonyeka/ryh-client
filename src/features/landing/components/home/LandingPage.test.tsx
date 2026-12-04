import { render, screen } from '@testing-library/react';

import { LandingPage } from './LandingPage';

describe('LandingPage', () => {
  it('opens with one h1, the two ways in and the trust points', () => {
    render(<LandingPage />);

    expect(screen.getByRole('main')).toContainElement(
      screen.getByRole('heading', { level: 1, name: 'Feel lighter. Live fuller.' }),
    );
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(
      screen.getByRole('button', { name: 'Take the free 2-min assessment (coming soon)' }),
    ).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByRole('link', { name: 'Create an Account' })).toHaveAttribute(
      'href',
      '/signup',
    );
    ['Dual board-certified MD', 'Physician-reviewed', 'Private & secure'].forEach((point) =>
      expect(screen.getByText(point)).toBeVisible(),
    );
  });

  it('follows the hero with the six drivers', () => {
    render(<LandingPage />);

    expect(
      screen.getByRole('region', { name: 'Six things that decide your weight.' }),
    ).toBeVisible();
  });

  it('describes the hero photo', () => {
    render(<LandingPage />);

    expect(screen.getByRole('img', { name: /Four smiling women/ })).toBeVisible();
  });
});
