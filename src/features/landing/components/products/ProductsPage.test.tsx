import { render, screen } from '@testing-library/react';

import { ProductsPage } from './ProductsPage';

describe('ProductsPage', () => {
  it('opens with the heading, the intro and a pile of the products', () => {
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
    expect(
      screen.getByRole('img', { name: 'Unicity Feel Great, StrongHold and Cleanse packs' }),
    ).toBeVisible();
    expect(screen.getByRole('searchbox', { name: 'Search for product' })).toBeVisible();
  });
});
