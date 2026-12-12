import { render, screen } from '@testing-library/react';

import { ProductsPage } from './ProductsPage';

describe('ProductsPage', () => {
  it('opens with the heading and the intro, without the product pile', () => {
    render(<ProductsPage />);

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'The supplements Dr. Dieter uses with patients',
      }),
    ).toBeVisible();
    expect(
      screen.getByText(/You order directly from Unicity, through Dr. Dieter’s link./),
    ).toBeVisible();
    // The pile of product photos was taken out of the hero (user, 2026-12-12).
    expect(
      screen.queryByRole('img', { name: 'Unicity Feel Great, StrongHold and Cleanse packs' }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole('searchbox', { name: 'Search for product' })).toBeVisible();
  });
});
