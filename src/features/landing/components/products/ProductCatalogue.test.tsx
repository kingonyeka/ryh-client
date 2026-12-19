import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { PRODUCTS } from '../../content/products';
import type { Product } from '../../types';
import { ProductCatalogue } from './ProductCatalogue';

function productNames() {
  return screen.queryAllByRole('heading', { level: 2 }).map((heading) => heading.textContent);
}

function chip(name: string) {
  return within(screen.getByRole('group', { name: 'Category' })).getByRole('button', { name });
}

describe('ProductCatalogue', () => {
  it('shows the first sixteen of all products, with Unicity’s categories and their counts', () => {
    render(<ProductCatalogue />);

    expect(productNames()).toHaveLength(16);
    expect(chip('All 34')).toHaveAttribute('aria-pressed', 'true');
    [
      'Bestsellers 10',
      'New 1',
      'Feel Great 11',
      'Health & Fitness 13',
      'Take Control 1',
      'Bundle Packs 4',
      'Accessories 6',
    ].forEach((name) => expect(chip(name)).toHaveAttribute('aria-pressed', 'false'));
    expect(screen.getByRole('navigation', { name: 'Product pages' })).toBeInTheDocument();
  });

  it('marks member-only and out-of-stock products', async () => {
    const user = userEvent.setup();
    render(<ProductCatalogue />);
    await user.click(chip('Accessories 6'));

    const card = (name: string) =>
      within(screen.getByRole('heading', { name }).closest('article')!);
    expect(
      card('Unicity Shopper Bag').getByText('Unicity members only · see the price on Unicity'),
    ).toBeVisible();
    expect(
      card('Balance Micro Hydro Flask®').getByText('Out of stock on Unicity right now'),
    ).toBeVisible();
    expect(card('BlenderBottle®').getByText('See the price on Unicity')).toBeVisible();
  });

  it('describes each product and links its own page on the store, without a price', () => {
    render(<ProductCatalogue />);

    const card = within(
      screen.getByRole('heading', { name: 'Feel Great Balance+' }).closest('article')!,
    );
    expect(card.getByText('Top Pick')).toBeVisible();
    expect(card.getByText('Feel Great')).toBeVisible();
    expect(card.getByText('30-day supply · 2 Balance, 1 Unimate')).toBeVisible();
    // Prices change on Unicity at any time, so the card leaves them out (user, 2026-12-12).
    expect(card.queryByText(/\$\d/)).not.toBeInTheDocument();
    expect(card.getByText('See the price on Unicity')).toBeVisible();
    const shop = card.getByRole('link', {
      name: 'Get Feel Great Balance+ on Unicity (opens in a new tab)',
    });
    expect(shop).toHaveAttribute(
      'href',
      'https://shop.unicity.com/usa/en/product/feel-great-balance?sku=37677&referralCode=260122501',
    );
    expect(shop).toHaveAttribute('target', '_blank');
  });

  it('narrows to a category, then a search within it', async () => {
    const user = userEvent.setup();
    render(<ProductCatalogue />);

    await user.click(chip('Bundle Packs 4'));
    expect(chip('Bundle Packs 4')).toHaveAttribute('aria-pressed', 'true');
    expect(chip('All 34')).toHaveAttribute('aria-pressed', 'false');
    expect(productNames()).toEqual([
      '3X',
      'Unimate + StrongHold Pack',
      'Balance + StrongHold Pack',
      'U Workout',
    ]);

    await user.type(screen.getByRole('searchbox', { name: 'Search for product' }), 'balance');
    expect(productNames()).toEqual(['Balance + StrongHold Pack']);
  });

  it('says when nothing matches and clears the search and category', async () => {
    const user = userEvent.setup();
    render(<ProductCatalogue />);

    await user.click(chip('Take Control 1'));
    await user.type(screen.getByRole('searchbox', { name: 'Search for product' }), 'fiber');

    expect(screen.getByRole('status')).toHaveTextContent('No products match “fiber”.');
    await user.click(screen.getByRole('button', { name: 'Clear search' }));
    expect(screen.getByRole('searchbox', { name: 'Search for product' })).toHaveValue('');
    expect(chip('All 34')).toHaveAttribute('aria-pressed', 'true');
    expect(productNames()).toHaveLength(16);
  });

  it('says so when a category has nothing in it', async () => {
    const user = userEvent.setup();
    render(
      <ProductCatalogue
        products={PRODUCTS.filter((item) => item.categories.includes('accessories'))}
      />,
    );

    await user.click(chip('New 0'));
    expect(screen.getByRole('status')).toHaveTextContent(/^No products match\.$/);
  });

  it('pages through more than sixteen products', async () => {
    const user = userEvent.setup();
    const [first] = PRODUCTS;
    if (!first) throw new Error('No products');
    const products: Product[] = Array.from({ length: 20 }, (_, index) => ({
      ...first,
      id: `product-${index + 1}`,
      name: `Product ${index + 1}`,
    }));
    render(<ProductCatalogue products={products} />);

    expect(productNames()).toHaveLength(16);
    await user.click(screen.getByRole('button', { name: 'Page 2' }));
    expect(productNames()).toEqual(['Product 17', 'Product 18', 'Product 19', 'Product 20']);

    // A new filter starts again from the first page.
    await user.click(chip('Feel Great 20'));
    expect(productNames()).toHaveLength(16);
    expect(screen.getByRole('button', { name: 'Page 1' })).toHaveAttribute('aria-current', 'page');
  });
});
